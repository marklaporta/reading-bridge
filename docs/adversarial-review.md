# Adversarial review: reading-bridge

Date: 2026-11-01. Snapshot: `passage-mining` at `3cf46de` (unmerged `mine-t6t7` at `e238b2f` for the T6/T7 audit).

**How this was made.** Codex CLI 0.166.0, model `gpt-6-astra` at `xhigh` reasoning, run headless in a read-only sandbox on a throwaway worktree. Round 1 ran six reviewers, one per slice (graph, engine, content, pipeline, UI, product). Round 2 ran seven auditors that checked every mined question in T0 to T5 one at a time, plus the unmerged T6/T7 mining work. Claude merged the results, removed duplicates and spot-checked the top claims against the code. The reviewers' own reports follow in full in the appendices, with their reproductions and suggested fixes.

**Caveat.** The reviewers were told to be adversarial. Some findings judge work in progress as if it were finished. For example, "T6/T7 have no questions" is true of `passage-mining`, but that mining is still under way on `mine-t6t7`, and conventions and strategy were held back on purpose until they get their own generators. Those findings still stand as statements of what a student can reach today.

## Top findings, ranked

Each entry lists the slices that raised it independently. Where Claude re-checked a claim directly, that is marked "verified".

### Critical

1. **The SAT end of the graph can't be reached.** Of 242 nodes, 58 are available. One SAT-tagged node is live (`visuals.quantitative@T7`, 20 items). The other ten SAT question types have no T7 items. Grammar (`conventions`) has no items in any band, and the writer excludes `conventions` and `strategy`. `tests/graph.test.ts` passes because it only checks that the SAT labels exist. *(graph, content, product)*
2. **Content gaps count as mastery.** `srs.ts:292` treats an unavailable node as satisfied once its gates are satisfied. `toItem()` also drops unavailable components, so a missing skill quietly stops being diagnosed and a student moves forward without showing it. *(product, graph #8)*

### High: hard rules broken today

3. **31 mined items (98 in the runtime bank) have 2 choices, not 4.** These are all `infer.said-or-figured`. The exception is written into `checks.mjs:12`, `items.ts:449` and the tests. In T3, 15 of 16 keys are "We figured it out", so always picking B scores about 94%. Verified: 31 mined items. *(all six slices)*
4. **AI-written passages still get served.** The bank has 2,910 template items and 422 Claude retellings. Retired items come back once fresh real-text items run out (`scheduler.ts:261`). In a simulated session the second question was the template "Mia was cheerful." `pov.said-vs-true@T0` has no real-text items at all. The data-bank passages (the reporter, planner and gardener scenarios) are also invented prose, yet they're attributed to the federal agency that published the table. *(engine, content, product)*
5. **Guessing quickly can earn mastery.** A wrong answer under the reading-time floor is discarded, but a correct one counts if it takes more than 1 second. Answering at 1.1 s with wrong, wrong, wrong, right, repeated, gives 25% real accuracy, 5/5 recorded, and status `reviewing`. A second route: once a question's passage has been on screen for 60 s, a 600 ms answer is not flagged as rapid. *(engine #1, #12)*
6. **One old probe pass overrides strong evidence of failure.** `probePassed` never expires. At 20% accuracy with predicted success of 0.28, `satisfied()` still returns true. *(engine #2)*
7. **Mining gates pass when a check is missing or garbled.** `!!r.oneAnswer` turns the string "false" into true. A missing no-passage check also passes (14 published items), and 85 published items have no distractor review. A retry also keeps an older approval even when the newer review contradicts it; `kidnapped-t5-005-r1-q1` is now live with the wrong speaker. *(pipeline #1, #3, #6; product #11)*
8. **The skill reviewer can't see what the skills mean.** It gets node ids without their descriptions. Literal retrieval passes as inference (`jungle-book-t5-007-q2`, `mcguffey-third-reader-t2-002-r1-q2`). A one-passage question passes as `compare.same-theme`, and a one-sentence lookup passes as `details.across-paragraphs`. *(pipeline #4, content #8)*

### High: learning-path and engine defects

9. **The grade 2 to 3 cliff is still there.** The median passage grows from 73 words at T2 to 167 at T3, and the shortest T3 passage is 150 words. The simulator stepped from a 61-word T2 passage to a 181-word T3 passage in one move, because length adds at most 0.3 logits and the step cap is 1.5. `details.across-paragraphs` and `structure.paragraph-roles` both first appear at T3, at the same moment the text gets longer. 38 of 152 T2 passages have FK above 4.0. *(graph #2, content #14, product #7)*
10. **Several bridge nodes don't have enough content to be mastered.** `words.context-clues@T3` has 4 qualifying items and needs 5 correct, so even a perfect reader gets stuck there; the perfect-reader simulation stalls on it. `central.central-message@T3` has 5. `main-idea@T3` and `paragraph-roles@T3` have 7 each. Retries also produced 23 duplicate question groups, which inflate these counts. *(product #2, pipeline #12, product #13)*
11. **The engine can stall or show a blank screen.** `lastNewB` can rule out every new candidate in the middle of a session (day 18 of an all-correct run). When every eligible item has been served, `startSession` makes an empty session and `SessionView` renders null. Nested remediation also serves skills that are paused for repair. *(engine #3, #4, #5)*
12. **The 80% success target isn't calibrated against real data.** Item difficulty comes from fixed constants, and the uncertainty term is switched off (`PREDICT.uncertainty = 0`). "Mastered" means 90% on a median item, which has no stated link to a perfect SAT score (0.9^50 ≈ 0.5%). Nothing tests timing or stamina. The simulations use the engine's own response model, and turning learning off didn't change the accuracy they report. *(engine #8, product #4, #9, #10, #12)*
13. **Most "quantitative evidence" items are really table lookups.** 13 of the 20 T7 items, and all 11 T6 items, ask the student to read a cell or do arithmetic. They don't ask whether the data supports a claim. Chart series have no legends. *(content #7, product #5, UI #20)*

### High: content defects that harm children or teach the wrong thing

14. **T2 has violent content.** A soldier threatens to "kill the boy before your eyes" (`fifty-famous-stories-retold-t2-011`), and a man shoots his helper with a pistol (`-t2-008`). The keyword regex misses both. The violence filter stops at T3, so T4 still has stabbing (`grimms-fairy-tales-t4-010`). Since students move by ability, not age, a 7-year-old can reach T4. *(content #3, pipeline #13)*
15. **Some keys are wrong or leave two right answers.** In `wind-in-the-willows-t3-004` Toad is keyed as "sick", but cutting the passage removed the part showing he's faking. `fifty-famous-people-t2-005-r1-q3` marks "People said he wrote the verses" wrong, though the passage says exactly that. `mcguffey-second-reader-t0-042-q1` accepts only "jumped and laughed" and marks "Jessie laughed" wrong (verified). Round 2 lists many more by item. *(content, pipeline)*
16. **The cleaner makes grammar errors.** It turns "every one of" into "everyone of" (verified in `old-granny-fox`) and "any one of" into "anyone of". It also cut the farmer's entrance from `black-beauty-t4-005` without recording the edit. Some excerpts leave references unresolved ("On this he often climbs…", "this one is Moppet"). 61 questions point to sentence ids like "s25" that the student never sees. *(pipeline #14, #15, content #11, #15, #16)*
17. **Picking the longest answer gets 58% right in T5**, against 25% for chance. It gets 40% across the whole bank. *(content #5)*

### High: UI and integrity

18. **Any child can open, reset or delete another child's profile.** Doing it only takes typing the visible name. The DevPanel, which includes reset and "1-minute session", ships in the student build (`App.tsx:210`, verified). Switching readers sends the previous child's seconds to the new child in TimeBack. *(UI #1, #3, #4)*
19. **A 6-year-old can't use it without reading help.** Tips, prompts and feedback are text only, with no read-aloud. The explanation after a correct answer disappears after 1.1 s (`AUTO_NEXT_MS = 1100`, verified). *(UI #5, #7)*
20. **XP and the focus timer measure the wrong things.** Ending a session after each correct answer earns more than 2× the XP for the same work. Quiet reading counts as idle after 60 s with no mouse movement. Leaving a tab open for a break lowers the learning credit for a correct answer. The live XP counter shows points that are taken away at the end. *(engine #9, #14; UI #2, #8, #10, #11)*

### Medium (summary; details in the appendices)

- Graph: informational cross-text work is gated behind literary theme. `quantitative` doesn't require claim-evidence. `stepsBack` stops after depth 2 and doesn't find an easier available node. `find-stated` and `key-details` are duplicates at T2. There's no decoding/fluency floor. Morphology stops at T4. Argument skills lack soundness and sufficiency. Poetry and drama structure are missing. Grammar nodes bundle several subskills, so one subskill can be mastered while another is never tested.
- Graph migration: `nodemap` ignores `graphVersion`. 45 v2 questions were rejected as needing a retag, and 44 archived items can't be recovered because retries strip `retag`.
- Engine: a confirmed skill stays confirmed after a failed review. One late review satisfies both confirmation gaps. Two tabs can each report the same session.
- Pipeline: cached work is keyed by a passage id based on position, so it can attach to different text after re-mining. The pair output has no `paragraphs` field and would crash the loader. Wording FK is diluted by short choices. A writer's `word-match` label turns off the overlap check. Public-domain status is asserted from the Gutenberg id alone. Writes aren't atomic. Coverage reports nodes as unavailable when they're actually open.
- UI: the skill map opens at 10px text with 242 nodes. Optional links are labeled "needs first". The meter shows full at 3 correct. "Reading level" shows the hardest band attempted, even when the answer was wrong. The header overflows on 320–375px phones. Dialogs don't trap focus and the question advances behind them. Evidence is shown only by color. Mobile scroll can leave the next passage off screen.
- Product: progress lives only in localStorage. No adult dashboard.

## Suggested order of work

1. **Restore the hard rules.** Require exactly 4 choices everywhere, and redesign said-or-figured as a 4-choice question. Admit only real text into the bank. Make missing reviews fail. Count fast correct answers the same way as fast wrong ones. Make probe passes expire.
2. **Stop gaps from counting as mastery.** Track "unassessed (no content)" separately from "satisfied". Have the availability check require enough distinct passages to cover acquisition, misses and reviews.
3. **Smooth the 2→3 bridge.** Mine 90 to 150 word real excerpts for upper T2 and lower T3. Add T2 steps for connecting adjacent sentences and two short paragraphs. Pace reading load across sessions. Fill `context-clues@T3`, `central-message@T3`, `main-idea@T3` and `paragraph-roles@T3`.
4. **Fix content.** Apply round 2's per-item fixes. Remove the T0 to T3 violence. Undo the "everyone of" replacement. Restore cut context. Rebalance answer lengths. Give the skill reviewer the node descriptions.
5. **Fix child safety and UX.** Add an adult-gated profile area. Remove the DevPanel from the student build. Add read-aloud. Make Next manual after a correct answer.
6. **Reach SAT coverage.** Build generators for conventions, transitions, synthesis and cross-text. Write quantitative-evidence items that need both the claim and the data. Add timed, unseen module assessments as the readiness gate.
7. **Calibrate.** Pilot with real students, fit item difficulty from their responses, and measure learning on unseen passages.

## Round 2: every question checked, one item at a time

Seven auditors used about 1.57M tokens. In T0 to T5, each read every mined question against its full passage. The T6/T7 auditor replayed every saved verdict in the unmerged mining output and re-checked the questions it flagged by hand.

| Scope | Items examined | Items with a defect | Critical rows |
|---|---:|---:|---:|
| T0 + T1 | 289 | 140 | 14 |
| T2 | 387 | 157 | 36 |
| T3 | 276 | 134 | 22 |
| T4 + all 63 data items | 183 | 102 (67 mined, 35 data) | 9 |
| T5 (first half) | 266 | 111 | 19 |
| T5 (second half) | 266 | 123 | 8 |
| **T0 to T5 total** | **1,667** | **767 (46%)** | **108** |

A Critical row is a wrong key, two defensible answers, or harmful content. Some rows group more than one item.

**What this adds to round 1:**

- **About 46% of live mined and data items have at least one defect.** The categories overlap. In order of frequency, the defects are broken or truncated context, mistagged skills (inference credited for retrieval; quant lookups tagged as evidence), duplicate pairs left by retries, and unsuitable content. The worst are the hard errors: 50+ wrong or non-unique keys across bands. Examples: "Nat's cap" vs "Nat's hat" at T0, geese vs boy as the actor at T2, a passage where "it" could be wind or chair at T4, and capybara vs "wild water hog" at T5.
- **There is much more age-inappropriate content than round 1 found.** T2 has 31 items flagged and T3 has 26, including suicidal wishes in Pinocchio, child beating, threatened scalding and child drowning. T4 has 18 and the first half of T5 has 32. An uncontextualized ethnic slur ("Hottentots") appears in a T5 passage and is repeated in a generated distractor. Because students advance by ability, a 6 or 7 year old can reach all of these.
- **The data items have no numeric errors.** All 63 data keys match their tables. Their problem is the skill tag, not the math.
- **T6/T7 on `mine-t6t7` is not ready to merge as SAT content.** Of 2,075 questions, 1,554 currently pass the gates. Three clear wrong keys survived review. When given no passage at all, the no-passage model picked the right key for 84.9% of the passing questions; the gate lets them through mainly because the model's reported confidence was low. Six of 11 SAT types have zero eligible T7 questions, and textual evidence has one. All 8 SAT pairs target `compare.across-genres@T7`, which isn't the SAT node `compare.cross-text@T7`, and only 2 of their 24 questions survive. That auditor pinned its report to `1d7e12d`, because the branch moved while it ran.

**What to do with this:** don't fix the bank one item at a time. The patterns point to pipeline fixes: give reviewers the node descriptions, make missing checks fail, deduplicate retries, require self-contained excerpts, screen content against the youngest reader rather than the band's age, and calibrate the no-passage gate by accuracy instead of the model's reported confidence. Then re-run review over the existing bank and quarantine every row in the round 2 tables below.

---

# Appendix A: round 1 slice reports

## Skill graph

1. **High — SAT coverage passes despite 19 of 20 terminal skills being unavailable**

   **Location:** `tests/graph.test.ts:69`, `src/graph/graph.ts:300`, `src/engine/items.ts:429`.

   **Evidence:** Loading the actual bank produces 242 nodes, 58 available nodes, and only **one available SAT-tagged node**: `visuals.quantitative@T7`. The coverage test checks only that each SAT label exists; it never checks availability or usable assessments.

   **Impact:** Ten of the eleven listed SAT question types have no schedulable T7 assessment. The graph cannot currently deliver or demonstrate the stated perfect-score outcome.

   **Fix:** Add an integration check requiring usable assessments and an executable prerequisite path for every SAT type. Keep planned coverage distinct from operational coverage.

2. **High — The T2→T3 transition still combines longer passages with new integration demands**

   **Location:** `src/graph/graph.ts:97`, `src/graph/graph.ts:152`, `scripts/mine/mine.mjs:28`.

   **Evidence:** Both `details.across-paragraphs` and `structure.paragraph-roles` first appear at T3. In the runnable mined bank, T2 passages have a median of **73 words**; T3 passages have a median of **167 words**, with a minimum of 150. There is no graph checkpoint for integrating two short paragraphs before entering this longer-text band. Paragraph-level topic identification is already part of [RI.2.2](https://www.thecorestandards.org/ELA-Literacy/RI/2/).

   **Impact:** A learner can encounter substantially more text and a new comprehension operation together—the transition this product is supposed to smooth.

   **Fix:** Introduce short-text integration steps at T2: connect adjacent sentences, identify each short paragraph’s topic, then combine two paragraphs. Require demonstrated progression through these before longer T3 integration.

3. **High — T3 literal comprehension requires no demonstrated sentence comprehension**

   **Location:** `src/graph/graph.ts:96`, `src/graph/graph.ts:235`, `src/graph/graph.ts:243`.

   **Evidence:** The complete gating ancestry of `details.key-details@T3` is:

   ```text
   details.key-details@T2
   details.find-stated@T2
   details.find-stated@T1
   details.find-stated@T0
   ```

   Sentence meaning, pronoun reference, and vocabulary links all have weight `0.3`, below the `0.4` gating threshold. `details.across-paragraphs@T3` similarly makes pronoun reference and linking words optional.

   **Impact:** Success locating explicit answers can unlock longer reading without evidence that the learner understands the sentence relationships needed to read it.

   **Fix:** Add assessable readiness checks for reference resolution and sentence relationships. Represent prerequisite necessity separately from the amount of incidental practice an answer provides.

4. **High — The stated-versus-inferred skill explicitly violates the four-choice requirement**

   **Location:** `src/graph/graph.ts:102`, `src/engine/items.ts:436`, `src/engine/items.ts:449`.

   **Evidence:** The graph’s tip defines two responses: “The story said it” and “We figured it out.” The item loader explicitly reduces these questions to those two choices. The runtime bank contains **98 two-choice items**, all targeting `infer.said-or-figured@T2` or `@T3`.

   **Impact:** This violates the product requirement and doubles chance accuracy to 50% on a skill that gates later answer-analysis work.

   **Fix:** Assess the distinction using four substantive alternatives—for example, choosing which of four statements is inferred—and migrate the existing binary items.

5. **High — The migration map rejects questions already tagged against graph version 2**

   **Location:** `scripts/mine/nodemap.mjs:12`, `scripts/mine/node-map.json:2`, `scripts/mine/llm.mjs:525`.

   **Evidence:** `mapTarget()` receives no source graph version, so a current ID that also appears as an old split is treated as unresolved. The collected artifacts contain **45 version-2 questions rejected for unresolved splits; 38 pass every other recorded gate**. Example: `mcguffey-eclectic-primer-t2-004-r1-q2`, “Why did John fall off the log?”, already targets the current cause-and-effect node.

   Furthermore, 44 of the 51 total split failures are archived runs, while `--retag` visits only current `writer.questions`.

   **Impact:** Valid assessed content disappears, thinning the progression and potentially preventing nodes from opening.

   **Fix:** Apply versioned migrations only to older tags. Migrate archived runs too, and add fixtures covering current-version IDs and historical questions.

6. **High — A grammar node can be learned without testing all the skills it claims**

   **Location:** `src/graph/graph.ts:142`, `src/graph/graph.ts:145`, `src/engine/srs.ts:174`.

   **Evidence:** `conventions.agreement` combines subject–verb and pronoun agreement; `conventions.commas` combines lists, introductory phrases, supplementary information, and prohibited punctuation. Progress records only the node, correct count, and passages.

   A direct reproduction with five subject–verb items across two passages, sufficiently strong estimates, and **zero pronoun-agreement items** changes `conventions.agreement@T7` to `reviewing`. College Board identifies these agreement skills separately in its [detailed testing points](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf).

   **Impact:** “Learned” can conceal an entirely unassessed SAT weakness.

   **Fix:** Split independent grammar operations into nodes, or require evidence coverage for explicit subskills before mastery. Stage the comma operations separately across bands.

7. **Medium — Informational cross-text comparison is unnecessarily gated by literary theme analysis**

   **Location:** `src/graph/graph.ts:176`, `src/graph/graph.ts:177`, `src/graph/graph.ts:178`.

   **Evidence:** The mandatory chain is:

   ```text
   compare.cross-text@T6
   → compare.across-genres@T5
   → compare.same-theme@T4
   → central.theme@T4
   → central.central-message@T3
   ```

   The last two nodes explicitly concern a story’s life theme and lesson. The cross-text node has 50 gating ancestors, including story retelling.

   **Impact:** A student capable of comparing scientific claims can be held back by an unrelated literary weakness.

   **Fix:** Separate informational comparison from literary-theme comparison. Gate SAT cross-text work on identifying claims, comparing viewpoints, and recognizing agreement or qualification.

8. **Medium — Quantitative evidence has no required evidence-reasoning prerequisite**

   **Location:** `src/graph/graph.ts:167`.

   **Evidence:** `visuals.quantitative` gives chart reading weight `0.5`, but `argument.claims-evidence` only `0.3`. None of `visuals.quantitative@T7`’s 14 gating ancestors belongs to the argument strand. With the other available prerequisites confirmed and no argument or inference progress, the actual status function returns `frontier`.

   **Impact:** Reading numbers can qualify a learner for questions requiring judgment about whether those numbers support a claim.

   **Fix:** Separate data extraction from evidence selection. Require demonstrated claim–evidence matching before the latter, with an available assessment rather than an automatically bypassed placeholder.

9. **Medium — Remediation stops before reaching an available easier skill**

   **Location:** `src/graph/graph.ts:336`, `src/graph/graph.ts:340`.

   **Evidence:** With the actual bank loaded:

   ```text
   stepsBack("words.non-literal@T5") → []
   ```

   T2–T4 versions are unavailable, but `words.non-literal@T1` is available with 218 items. The `depth < 2` limit stops traversal before reaching it. The scheduler uses this result to find easier remediation targets.

   **Impact:** A struggling learner has no fallback from this function despite existing easier practice.

   **Fix:** Traverse unavailable prerequisites until an available ancestor is found, using a visited set. Test this against the actual availability configuration.

10. **Medium — Two T2 literal-detail nodes duplicate the same assessed operation**

    **Location:** `src/graph/graph.ts:95`, `src/graph/graph.ts:96`.

    **Evidence:** `find-stated` asks for an explicitly stated answer; `key-details` asks explicitly stated who/what/where/when/how questions. Both exist at T2, and the former gates the latter.

    The bank contains the same passage, question, and answer under both nodes:

    ```text
    burgess-bird-book-t2-018-r1-q1 → details.find-stated@T2
    burgess-bird-book-t2-018-q1    → details.key-details@T2
    “What color was Boomer's coat?” → “Brown and gray”
    ```

    **Impact:** The engine maintains separate mastery states and adds a progression gate without adding a distinct reading demand.

    **Fix:** Merge the overlapping T2 nodes, or define and enforce a measurable distinction such as exact retrieval versus paraphrased retrieval.

11. **Medium — The graph has no route below vocabulary for an early reader who cannot decode**

    **Location:** `src/graph/graph.ts:123`, `tests/graph.test.ts:59`.

    **Evidence:** The test explicitly states, “Vocabulary is the floor (below it is decoding).” T0 contains only synonyms, explicit details, feelings, and reported-versus-true statements. No decoding or fluency skill exists.

    **Impact:** The graph assumes a foundation that the “every student, starting at six” goal does not guarantee. It cannot distinguish a comprehension failure from inability to read the words. [RF.1.3 and RF.1.4](https://www.thecorestandards.org/ELA-Literacy/RF/1/) identify decoding and fluency as foundations.

    **Fix:** Add a diagnostic and remediation route for decoding and fluency, or an explicit assessed handoff to instruction that supplies them.

12. **Medium — Morphology ends before the advanced vocabulary it should support**

    **Location:** `src/graph/graph.ts:124`, `src/graph/graph.ts:127`, `src/graph/graph.ts:128`.

    **Evidence:** `words.word-parts` ends at T4 and describes elementary examples such as `un-`, `re-`, `-ful`, and `-less`. No advanced morphology successor exists, and neither SAT vocabulary step depends on it. [L.6.4b](https://www.thecorestandards.org/ELA-Literacy/L/6/) requires Greek/Latin roots; [L.9–10.4b](https://www.thecorestandards.org/ELA-Literacy/L/9-10/) extends this to derivational patterns.

    **Impact:** The graph drops a reusable strategy just as academic vocabulary becomes more demanding.

    **Fix:** Add progression through roots, affixes, and derivational families at T5–T7, connected to contextual vocabulary tasks.

13. **Medium — Argument evaluation omits soundness, relevance, and sufficiency**

    **Location:** `src/graph/graph.ts:170`, `src/graph/graph.ts:171`, `src/graph/graph.ts:172`.

    **Evidence:** The entire argument progression is finding reasons, identifying claims/evidence, and choosing a finding that would support or weaken a claim. No node assesses whether existing reasoning is sound, evidence is sufficient, or irrelevant evidence has been introduced—the explicit demands of [RI.8.8](https://www.thecorestandards.org/ELA-Literacy/RI/8/).

    **Impact:** A learner can finish the argument strand without demonstrating those distinctions, leaving a gap between recognizing support and evaluating an argument.

    **Fix:** Add separate steps for relevance, sufficiency, and reasoning errors before advanced support/weaken questions.

14. **Medium — The grade-3 literary-structure bridge omits poetry and drama**

    **Location:** `src/graph/graph.ts:151`, `src/graph/graph.ts:152`, `src/graph/graph.ts:154`.

    **Evidence:** Early structure nodes cover setting/problem/ending and paragraph roles. Sentence-or-section function first appears at T5. None explicitly assesses scenes, stanzas, or how successive literary sections build on earlier ones, as required by [RL.3.5](https://www.thecorestandards.org/ELA-Literacy/RL/3/).

    **Impact:** Prose paragraph competence can stand in for literary-structure competence, leaving an unsupported transition when the text format changes.

    **Fix:** Add short public-domain poem and drama steps for stanza/scene identification and relationships between sections before advanced rhetorical-function analysis.

15. **Low — The skill map shows a full progress bar before mastery evidence is sufficient**

    **Location:** `src/graph/view.ts:29`.

    **Evidence:** Fill uses `p.correct / 3`. Calling `nodeView()` with three correct answers, one passage, and predicted success `0.9` returns `fill: 1`. Actual mastery requires five correct answers, two passages, and the lower-confidence threshold in `src/engine/srs.ts:74`.

    **Impact:** The learner sees apparently complete progress while additional evidence is still required.

    **Fix:** Derive the display from the shared mastery requirements, including passage diversity and confidence.

16. **Low — The published graph diagram omits 68 current nodes**

    **Location:** `docs/skill-graph-v2.mmd:170`, `src/graph/layout.ts:111`.

    **Evidence:** Parsing the diagram yields **174 node declarations**, versus **242** generated by `graph.ts`. Missing nodes include every conventions node and every strategy node. Its T7 subgraph therefore omits both grammar endpoints and the answering-strategy progression.

    **Impact:** The supplied review artifact materially misrepresents SAT coverage and prerequisite structure.

    **Fix:** Regenerate the diagram from the current graph and add a consistency check for node and edge sets.

## Adaptive engine

1. **High — Fast guessing can produce mastery at 25% accuracy**

   **Location:** [src/engine/expected-time.ts:96](../src/engine/expected-time.ts:96), [src/engine/learner.ts:53](../src/engine/learner.ts:53).

   **Evidence:** Correct answers count unless faster than one second; wrong answers are discarded below the longer reading floor. Using the first 20 real `details.find-stated@T0` items, answering each in 1.1 seconds with the sequence `wrong, wrong, wrong, right` repeated five times produced:
   - Actual accuracy: **25%**.
   - Recorded mastery evidence: **5 correct / 5 attempts**.
   - Status: **`reviewing`**; predicted standard-item success: **90.09%**.

   This systematically turns lucky guesses into evidence of reading ability. Losing session XP does not undo the mastery or unlocks.

   **Fix:** Classify insufficient reading time independently of correctness. Apply the same evidence exclusion to both outcomes and test this sequence through `pick()`.

2. **High — One remembered probe pass overrides overwhelming evidence of failure**

   **Location:** [src/engine/srs.ts:159](../src/engine/srs.ts:159), [src/engine/srs.ts:299](../src/engine/srs.ts:299).

   **Evidence:** A correct probe permanently sets `probePassed`; `satisfied()` subsequently accepts `probePassed && enoughAnswers(p)` without checking current ability. On 25 distinct T0 items, making answers 1, 7, 13, 19 and 25 correct—with only answer 1 marked as a probe—produced **20% accuracy**, `standardP = 0.2832`, `standardPLow = 0.2600`, yet **`satisfied() === true`**.

   Five cumulative successes eventually open the prerequisite even while the engine predicts near-chance performance.

   **Fix:** Require current confidence and recent representative evidence for probe-based satisfaction. Revoke a provisional probe pass when subsequent evidence contradicts it.

3. **High — Nested remediation selects skills explicitly paused for repair**

   **Location:** [src/engine/scheduler.ts:119](../src/engine/scheduler.ts:119), [src/engine/remediation.ts:206](../src/engine/remediation.ts:206).

   **Evidence:** Remediation candidates are inserted without consulting `paused`. With an episode repairing `central.main-idea@T2` through `details.key-details@T2`, and a nested episode repairing that detail skill through T1, `pausedNodes()` includes `details.key-details@T2`. Nevertheless, `candidates()` assigns it priority **3**, and `nextBlock()` selected **`key-details-9o91cn`** on that paused skill.

   The parent episode bypasses the child episode’s pause, allowing repeated failures on the skill whose prerequisites are still being repaired.

   **Fix:** Apply pause exclusions to remediation targets, fallback prerequisites and companions. Only the deepest unresolved work should make a paused node eligible again.

4. **High — The difficulty-step limit can block every remaining new skill**

   **Location:** [src/engine/scheduler.ts:266](../src/engine/scheduler.ts:266), [src/engine/session.ts:203](../src/engine/session.ts:203).

   **Evidence:** The absolute step restriction applies even when moving to easier work and remains active in the relaxed planning pass. Reviews never update `lastNewB`.

   In an all-correct run of 20 questions per day, day 18 reached question 15 with `lastNewB = 6.61`. Every remaining new-work candidate was outside the permitted range. The engine served T1 reviews; removing only `lastNewB` immediately selected **`paragraph-roles-1a4ceol`**, predicted at **89.76%**.

   Reviewing easier material cannot release this restriction. Progress becomes dependent on restarting the session.

   **Fix:** Restrict upward difficulty jumps, permit necessary downward moves, and relax the step restriction when it excludes all eligible new or remedial work.

5. **High — Exhausted eligible items create a blank, resumable session**

   **Location:** [src/engine/scheduler.ts:209](../src/engine/scheduler.ts:209), [src/engine/session.ts:100](../src/engine/session.ts:100), [src/components/SessionView.tsx:100](../src/components/SessionView.tsx:100).

   **Evidence:** Marking the **960 items targeting an empty learner’s candidate skills** as recently served makes `nextBlock()` return `undefined`. `startSession()` still creates a session with no block; `SessionView` then returns `null`. This state is reachable through rapid answers, which consume item history without creating progress.

   A struggling or disengaged reader can exhaust their eligible material and encounter a blank screen, while harder material remains locked for up to 30 days.

   **Fix:** Return an explicit exhaustion result instead of starting an empty session. Provide a recovery screen and a deliberate replenishment or controlled-repeat policy.

6. **High — The engine actively serves fabricated reading passages**

   **Location:** [src/engine/items.ts:593](../src/engine/items.ts:593), [src/engine/scheduler.ts:261](../src/engine/scheduler.ts:261).

   **Evidence:** The runtime bank includes **2,910 template items and 422 retold items**. Retirement is conditional on having 20 real-text items, and retired items return when current items are exhausted. Using the repository’s simulated learner with level `1.5`, seed `101`, the **second question** was template item **`same-meaning-8uma9d`**, whose passage is “Mia was cheerful.”

   This directly violates the requirement that all reading text be real public-domain text; it is ordinary scheduling behavior, not an inaccessible legacy bank.

   **Fix:** Exclude template and retold passages from the production bank. Supply sufficient public-domain material for foundational skills and handle shortages explicitly.

7. **High — The production bank violates the four-choice requirement**

   **Location:** [src/engine/items.ts:449](../src/engine/items.ts:449), [tests/items.test.ts:29](../tests/items.test.ts:29).

   **Evidence:** `minedItems()` explicitly reduces “said it / figured it out” questions to two choices. The runtime bank contains **98 two-choice items**, including **31 mined items**. Example: **`said-or-figured-1pmqw6a`** offers only “The story said it” and “We figured it out.” The test explicitly permits this exception.

   These questions double the chance success rate and violate the owner’s uniform assessment format.

   **Fix:** Require exactly four valid choices at ingestion and bank construction. Replace the binary question form with a four-choice assessment and remove the test exception.

8. **Medium — Prediction completely ignores the uncertainty it claims to incorporate**

   **Location:** [src/engine/model.ts:95](../src/engine/model.ts:95), [tests/model.test.ts:14](../tests/model.test.ts:14).

   **Evidence:** `PREDICT.uncertainty` is **0**, making the variance term in `skillP()` disappear. For `theta - b = 2`, both variance **0.05** and variance **4** predict **91.06%** success. Numerically averaging the stated logistic response over a normal ability distribution with mean 2 and variance 4 gives approximately **83.14%**.

   Thin or borrowed estimates receive the same predictions as well-established abilities, undermining the scheduler’s success target. The test copies the configurable expression, so it accepts the disabled uncertainty correction.

   **Fix:** Incorporate posterior uncertainty in prediction and validate calibration separately for new, borrowed and well-measured estimates.

9. **Medium — Silent reading becomes “idle” after one minute**

   **Location:** [src/engine/focus.ts:28](../src/engine/focus.ts:28), [src/engine/focus.ts:49](../src/engine/focus.ts:49).

   **Evidence:** Only pointer or keyboard activity refreshes `lastInput`; visible reading stops counting after 60 seconds. Real item **`key-details-69j33`** has a 205-word passage and an engine-estimated completion time of **122.62 seconds**. Reading and answering without incidental mouse movement loses approximately half that focused time.

   Longer passages and slower early readers are disproportionately undercounted. Session duration and TimeBack activity depend on mouse movement rather than demonstrated reading.

   **Fix:** Make inactivity detection aware of the current reading task and expected duration. Reconcile a completed answer with the preceding visible reading interval.

10. **Medium — A failed retention check leaves the skill “confirmed”**

   **Location:** [src/engine/srs.ts:195](../src/engine/srs.ts:195), [src/engine/srs.ts:296](../src/engine/srs.ts:296).

   **Evidence:** On the first review miss, the engine clears `passedGaps` but leaves `status: 'confirmed'`. A confirmed node with a 30-day interval that fails its due review remains confirmed and receives its next due date **15 days later**. `satisfied()` continues to return true regardless of its ability estimate.

   The map and prerequisite gates continue asserting confirmed retention after its supporting review history has been invalidated.

   **Fix:** Demote confirmed skills to a rechecking state after a failed retention check, schedule a prompt recheck, and require fresh spaced evidence before restoring confirmation.

11. **Medium — One late review satisfies both required confirmation checks**

   **Location:** [src/engine/srs.ts:129](../src/engine/srs.ts:129).

   **Evidence:** Confirmation checks `passedGaps.some(g >= 0.8)` and separately `passedGaps.some(g >= 6)`. The same gap satisfies both. Developing a node, then answering its first review correctly seven days later, produces **`passedGaps: [7]`** and **`status: 'confirmed'`**.

   A single four-choice success substitutes for the documented day-scale and week-scale retention checks.

   **Fix:** Require distinct successful review events, with explicit ordering and gap requirements. Add a regression case where the first review is overdue by a week.

12. **Medium — Earlier passage time disables guessing detection on later questions**

   **Location:** [src/engine/session.ts:186](../src/engine/session.ts:186), [tests/nudge.test.ts:57](../tests/nudge.test.ts:57).

   **Evidence:** `pick()` evaluates rapid guessing using `Math.max(msReading, msSinceShown)`. After a passage has been visible for 60 seconds, a newly displayed question answered in **600 ms** is treated as non-rapid—even though the classifier declares sub-second correct answers physically impossible. The test explicitly approves this behavior for wrong answers.

   A reader can rush through companion questions without reading their prompts or choices and still affect mastery, remediation and XP normally.

   **Fix:** Track passage exposure separately from question exposure. Previously reading the passage should remove its reading cost, not remove the minimum time needed for a new question.

13. **Medium — Two tabs can report the same session twice**

   **Location:** [src/engine/session.ts:317](../src/engine/session.ts:317), [src/engine/session.ts:346](../src/engine/session.ts:346).

   **Evidence:** Deduplication checks only the supplied in-memory `app.reported`. Finishing two copies of the same answered session produced **two completion events with the same run ID**. Opening another tab can auto-finish the saved session while the original tab still holds its unreported copy. The mock adapter also emits every completion without deduplication.

   TimeBack can receive duplicated or inconsistent XP and mastery reports. The “second tab” test avoids this case by giving the second call the already-updated `reported` array.

   **Fix:** Coordinate session ownership across tabs and persist an idempotent completion record before reporting. Deduplicate completion delivery by profile and run ID.

14. **Medium — Ending sessions after each success substantially increases XP**

   **Location:** [src/engine/xp.ts:114](../src/engine/xp.ts:114), [src/engine/session.ts:313](../src/engine/session.ts:313).

   **Evidence:** Every perfect session receives at least one bonus XP, then its total is rounded. Four correct questions, each taking and expecting 30 seconds, earn **3 XP** in one two-minute session. Ending after each question earns **2 XP × 4 = 8 XP** for identical work and focused time. Early exit uses the same payout rules.

   The reward system favors repeatedly stopping practice rather than sustained, accurate reading.

   **Fix:** Remove the per-session minimum bonus, retain fractional XP internally, and make rewards invariant to splitting identical work across sessions.

## Slice 3: Mined passages and questions

1. **Critical — The content bank cannot support the SAT endpoint.**

   **Location:** `src/content/mined/items.json`, `src/content/mined/bank.json`, `src/content/data/bank.json`.

   **Evidence:** Across all 1,604 accepted mined questions, T6 and T7 each have **zero questions**. Their 271 and 416 candidate passages never reach the question bank. The data bank supplies 20 T7 questions, all targeting `visuals.quantitative@T7`. The other ten SAT question types listed in `src/graph/graph.ts` have no T7 inventory.

   **Impact:** Students cannot progress through SAT reading, grammar, transitions, synthesis, or cross-text assessment, regardless of demonstrated ability.

   **Fix:** Complete and validate T6–T7 question inventories across every SAT type, with enough independent passages for practice, mastery checks, and review.

2. **High — AI-written passages remain eligible for normal instruction.**

   **Location:** [SOURCES.md:26](../SOURCES.md:26), [items.ts:593](../src/engine/items.ts:593); passage `beaver`.

   **Evidence:** SOURCES explicitly describes “new grade 2 to 3 wording by Claude.” `bank()` still includes `templateItems()` and `passageItems()`. Retirement merely deprioritizes them; `scheduler.ts:261–263` permits retired items when fresh replacements are unavailable. `nonfiction.ts:46` supplies the invented sentence “I think beavers are the best builders in the woods.”

   **Impact:** The app violates the requirement that all reading passages be real public-domain text. A source URL for underlying facts does not make new wording an excerpt.

   **Fix:** Replace retellings and templates with verified excerpts and remove their eligibility, including fallback eligibility.

3. **High — T2 includes explicit threats to kill a child and a pistol attack.**

   **Location:** `src/content/mined/bank.json`; items `fifty-famous-stories-retold-t2-011-r1-q2`, `fifty-famous-stories-retold-t2-008-q2`.

   **Evidence:** The first passage says, “If you fail, my sol-diers shall kill the boy before your eyes.” The second describes a man drawing a pistol, shooting his helper, and grazing his shoulder. Both supply accepted, available questions. The screening regex in `scripts/mine/mine.mjs:122` catches `killed` and `shot him`, but misses these formulations.

   **Impact:** Early readers receive threats of child execution and interpersonal gun violence in the grade-2 bridge.

   **Fix:** Remove these excerpts from T0–T2 and review complete scenes for age suitability rather than relying on inflection-sensitive keyword matches.

4. **High — Thirty-one questions have two choices, and T3 rewards always choosing B.**

   **Location:** `src/content/mined/bank.json`; `adventures-of-reddy-fox-t2-003-q1`, `burgess-bird-book-t3-004-q3`; [items.ts:449](../src/engine/items.ts:449).

   **Evidence:** Fifteen T2 and sixteen T3 questions contain one answer plus one lure. Runtime explicitly renders these as `[SAID, FIGURED]`. **15/16 T3 keys are `FIGURED`**, so always choosing the second option earns **93.75%** without reading. `scripts/mine/checks.mjs:13–15` expressly exempts this skill from four-choice validation.

   **Impact:** This violates the four-choice requirement and makes apparent mastery obtainable through position guessing.

   **Fix:** Redesign these as four mutually exclusive classifications, remove the exception, and balance keys before applying the normal shuffle.

5. **High — Answer length reveals T5 keys at more than twice chance accuracy.**

   **Location:** `src/content/mined/bank.json`; example `a-little-princess-t5-005-q1`.

   **Evidence:** Across all **532 four-choice T5 items**, selecting the longest answer by character count achieves **58.02% expected accuracy**, breaking ties uniformly. Restricting to available targets still yields **57.84%**. Across all 1,573 four-choice mined items, the same heuristic scores **39.60%**. In the example, answer lengths are **67, 52, 59, 55** characters.

   **Impact:** The bank rewards a superficial strategy and inflates reading estimates. The effect survives choice shuffling.

   **Fix:** Rebalance answer lengths across each band and skill, then run passage-blind heuristic checks over the entire accepted bank. The current per-item word-length threshold misses this aggregate pattern.

6. **High — The Toad excerpt teaches students to accept a deception as fact.**

   **Location:** `src/content/mined/bank.json`; `wind-in-the-willows-t3-004-q2`, `wind-in-the-willows-t3-004-r1-q3`.

   **Evidence:** “What is wrong with Toad?” keys **“He is sick or ill.”** Another item treats “Toad is very ill” as a supported inference. The excerpt supplies only Toad’s claims. The omitted surrounding scene warns that he is being artful; immediately afterward he “hopped lightly out of bed” and escapes. [Original chapter](https://www.gutenberg.org/cache/epub/289/pg289-images.html).

   **Impact:** Removing the decisive context reverses the scene’s meaning and undermines the distinction between a character’s statements and established truth.

   **Fix:** Include enough original context to expose the deception, or ask strictly what Toad *claims* about himself.

7. **High — Most “Data and text together” items assess arithmetic or lookup instead.**

   **Location:** `src/content/data/bank.json`; `data-us-temp-q4`, `data-fargo-snow-q2`, `data-nd-cass-q2`.

   **Evidence:** **24/31** items tagged `visuals.quantitative` are table lookup, counting, comparison, or arithmetic tasks: all eleven T6 items and thirteen of twenty T7 items. Examples ask how much temperature fell, how many months have lows below 20°F, and how much population increased. They do not require selecting evidence for the accompanying passage’s claim. The node definition requires completing or supporting a claim in a text (`graph.ts:167`).

   **Impact:** Students can earn quantitative-evidence mastery without demonstrating the text-and-data reasoning the node represents.

   **Fix:** Retag these as chart-reading prerequisites and populate quantitative evidence with questions requiring both the claim and the table.

8. **High — Literal retrieval is repeatedly credited as inference mastery.**

   **Location:** `src/content/mined/bank.json`; `mcguffey-third-reader-t2-002-r1-q2`, `fabre-insect-adventures-t5-009-q1`, `jungle-book-t5-007-q2`.

   **Evidence:** The T2 feelings-inference question asks how John feels when making toys, although the passage says the work “delighted him.” The wasp’s supposed inference answer is explicitly supplied as “wild enthusiasm of victory.” The Jungle Book item awards `infer.strongest-inference@T5` for confidence even though the passage states, “It gave him confidence in himself.” Its explanation incorrectly argues that the feeling is unstated because the exact word “confident” is absent.

   **Impact:** Synonym matching produces unearned inference mastery, allowing progression without the intended reasoning.

   **Fix:** Retag explicit paraphrases as stated comprehension and require inference items to connect clues to a genuinely unstated conclusion.

9. **High — A fact/opinion item marks a true report as false.**

   **Location:** `src/content/mined/bank.json`; `fifty-famous-people-t2-005-r1-q3`.

   **Evidence:** The passage explicitly says some people attributed newspaper verses to Henry. Asked “Which is a fact about Henry from the text?”, the item rejects **“People said he wrote the verses.”** Its explanation rejects that option because the attribution itself was false. But the statement that people *made* the attribution is true.

   **Impact:** The feedback teaches students to confuse the truth of a reported statement with the truth of its contents—a foundational evidence distinction.

   **Fix:** Change the lure to “Henry wrote the newspaper verses,” or explicitly ask which claim about authorship is true.

10. **Medium — A beginning reader can select a true answer and be marked wrong.**

    **Location:** `src/content/mined/bank.json`; `mcguffey-second-reader-t0-042-q1`.

    **Evidence:** Passage: “Jessie jumped and laughed.” Question: “What did Jessie do?” The key is “Jessie jumped and laughed,” but **“Jessie laughed”** is a wrong choice labeled `word-match`. It directly answers the question truthfully.

    **Impact:** The earliest instruction penalizes valid comprehension and expects an unstated completeness rule.

    **Fix:** Ask “Which answer tells both things Jessie did?” or replace the partial-but-true option with a contradicted action.

11. **Medium — Mining silently removes narrative paragraphs needed to identify speakers.**

    **Location:** `src/content/mined/bank.json`; passage `black-beauty-t4-005`, items `black-beauty-t4-005-q2` and `-r1-q1`; [mine.mjs:169](../scripts/mine/mine.mjs:169).

    **Evidence:** The stored passage jumps from the driver’s speech to “‘I beg your pardon, sir,’ he said,” without introducing the farmer. The original contains the missing farmer-arrival paragraph and another paragraph describing his examination. Both are absent, yet `edits` is empty and SOURCES lists “none.” [Original passage](https://www.gutenberg.org/cache/epub/271/pg271-images.html).

    **Impact:** Questions ask students to attribute actions to a character whose introduction was deleted. The recorded provenance also conceals substantive cuts.

    **Fix:** Preserve contiguous source spans, record every internal omission, and reject cuts that remove speaker or antecedent introductions.

12. **Medium — Data-source attribution is incorrectly reused as authorship of invented scenarios.**

    **Location:** `src/content/data/bank.json`, passage `data-river-swings`; [items.mjs:91](../scripts/data/items.mjs:91), [build.mjs:28](../scripts/data/build.mjs:28).

    **Evidence:** The passage introduces an unnamed local reporter and a claim about river flow. Similar passages introduce a planner, gardener, economist, and demographer. These scenarios are authored in `scripts/data/items.mjs`; the builder nevertheless assigns `author: t.agency` and the table’s URL as the passage source. `src/content/data/SOURCES.md` documents the tables, not these paragraphs.

    **Impact:** Authentic federal data gives unsupported provenance to surrounding prose, violating the real-text requirement.

    **Fix:** Source the prose independently using exact public-domain excerpts and distinguish passage authorship from dataset provenance.

13. **Medium — Accepted questions can be solved entirely from their stems and choices.**

    **Location:** `src/content/mined/bank.json`; `burgess-bird-book-t2-002-q2`, `burgess-bird-book-t2-028-q3`.

    **Evidence:** One asks whether **“They show good taste”** is fact or opinion, reproducing the entire relevant statement in the stem. Another asks which sentence is an opinion and offers “It really is a very pretty song” against factual descriptions. Neither requires reading its passage. Both have `gates.needsPassage: true` in `items.json`.

    **Impact:** The engine receives apparent success on T2 passages that the student need not decode or comprehend.

    **Fix:** Make the task depend on contextual evidence or perspective, and rerun a passage-blind review that must fail to identify the key reliably.

14. **Medium — The T2–T3 inventory does not provide a consistently small difficulty bridge.**

    **Location:** `src/content/mined/bank.json`; passage `burgess-bird-book-t2-014`; `scripts/mine/mine.mjs:57–58`.

    **Evidence:** The bank’s stored FK estimates put **38/152 T2 passages above 4.0** and **52/152 above the T3 median of 3.71**, despite T2’s grade-2 label. The example reaches FK **4.94**, with “astonishment,” “brassy-green,” and “iridescence.” Meanwhile, median passage length rises from **73 words at T2 to 167 at T3**; only twelve T2 passages exceed 100 words.

    **Impact:** Vocabulary difficulty is uneven within T2, followed by a large typical increase in reading volume—the discontinuity this product is meant to address.

    **Fix:** Independently review T2 decoding demands and add substantially more real excerpts spanning the upper-T2/lower-T3 length range. Sequence them by demonstrated text difficulty.

15. **Medium — Early-reader excerpts lack the referents needed to understand their questions.**

    **Location:** `src/content/mined/bank.json`; `burgess-animal-book-t1-059-q3`, `mcguffey-third-reader-t1-030-q1`.

    **Evidence:** The first passage consists solely of “On this he often climbs out to lie for hours. His voice is a deep grunt or bellowing roar.” It then asks, **“How does he feel about it?”** Neither the animal nor “this” is identified. The second ends **“they talked as follows: Henry.”**, with the promised dialogue missing.

    **Impact:** Beginning readers must tolerate unresolved references and broken excerpts, encouraging local word matching instead of coherent comprehension.

    **Fix:** Expand to the minimum self-contained original span and reject unresolved demonstratives, pronouns, and dialogue lead-ins before question generation.

16. **Medium — Questions reference sentence identifiers that the passage UI never displays.**

    **Location:** `src/content/mined/bank.json`; `wind-in-the-willows-t4-010-q2`; [Passage.tsx:52](../src/components/Passage.tsx:52).

    **Evidence:** **61 accepted questions** reference numbered sentences. The example asks, “In sentence s25, who does the word ‘him’ refer to?” The renderer displays paragraph numbers when requested, but sentence spans contain only their text; `s25` exists solely as an internal identifier. Mining also counts fragments such as “Lame!” as separate sentences.

    **Impact:** Students must reconstruct an undocumented numbering scheme before answering, adding irrelevant difficulty.

    **Fix:** Quote the relevant clause in the question, or visibly number sentences using the same segmentation that generated the item.

## Mining pipeline

1. **High — Retrying preserves a wrong key that the newer review explicitly contradicts**

   **Location:** [scripts/mine/llm.mjs:520](../scripts/mine/llm.mjs:520); item `kidnapped-t5-005-r1-q1`.

   **Evidence:** The published item says Mr. Riach injured the narrator because he supposedly says “it was me that gave it ye.” In the passage, that speaker is the sailor who brings medicine prepared by Riach. The newer review explicitly identifies this attribution error, but collection preserves the earlier item using its earlier approval.

   **Impact:** A repair run leaves students learning—and being scored against—a demonstrably wrong interpretation.

   **Fix:** Revalidate retained questions during retries, including their explanations. Archive old versions for audit without automatically republishing their approvals.

2. **High — A published question has two text-supported answers**

   **Location:** Item `mcguffey-second-reader-t0-042-q1`; [saved review:79](../src/content/mined/work/T0/mcguffey-second-reader-t0-042.json:79).

   **Evidence:** Passage: “Jessie jumped and laughed.” Question: “What did Jessie do?” The key is “Jessie jumped and laughed.” A distractor is “Jessie laughed.” Both answer the question truthfully. The reviewer marks `oneAnswer: true`, dismissing the shorter answer as “incomplete,” although the stem never requests both actions.

   **Impact:** An early reader can understand the passage and still receive an incorrect mark.

   **Fix:** Change the stem to explicitly request both actions or replace the true distractor. Require reviewers to evaluate each option against the actual stem, including true-but-partial answers.

3. **High — Missing passage-free checks count as successful checks**

   **Location:** [scripts/mine/llm.mjs:425](../scripts/mine/llm.mjs:425), [line 495](../scripts/mine/llm.mjs:495).

   **Evidence:** `gates.needsPassage = !np || ...` passes when no result exists. The published bank contains **14 such items**, including `tale-of-tom-kitten-t0-001-q2`. Missing batch answers also become entries with undefined choices and confidence zero. Resume skips an entire work file whenever `w.noPassage` exists, even if only some questions were checked.

   **Impact:** Failed calls and incomplete responses silently bypass a gate intended to prevent passage-free guessing.

   **Fix:** Require a valid result for every question; represent missing checks as pending. Resume by missing question ID rather than by array existence.

4. **High — Skill review approves questions that do not exercise their graph nodes**

   **Location:** [scripts/mine/llm.mjs:333](../scripts/mine/llm.mjs:333), [line 376](../scripts/mine/llm.mjs:376).

   **Evidence:** The reviewer receives skill IDs without their graph descriptions. Published item `grimms-fairy-tales-t4-010-q2` targets `details.across-paragraphs@T4`, but asks an armor color answered entirely by `s11`. Item `fabre-life-of-the-spider-t5-010-r1-q1` targets `compare.same-theme@T5`, whose definition requires two texts, but compares two families within one passage. Both passed `skillOk`.

   **Impact:** Correct answers produce evidence of mastery for harder skills the student never performed.

   **Fix:** Supply current node definitions to reviewers. Enforce structural requirements: cross-text items need two texts; across-paragraph items need evidence from multiple paragraphs.

5. **High — The pipeline deliberately publishes two-choice questions**

   **Location:** [scripts/mine/checks.mjs:12](../scripts/mine/checks.mjs:12), [scripts/mine/llm.mjs:282](../scripts/mine/llm.mjs:282), [tests/mining-checks.test.ts:13](../tests/mining-checks.test.ts:13).

   **Evidence:** Writer instructions, validation, and tests explicitly exempt `infer.said-or-figured` from four choices. **31 published items** have only two choices, including `adventures-of-reddy-fox-t2-003-q1`.

   **Impact:** This directly violates the product requirement and raises random-choice success from 25% to 50%.

   **Fix:** Redesign this question form around four substantive alternatives, then require four distinct choices for every skill in prompts, validators, runtime loading, and tests.

6. **High — Missing and malformed reviewer fields are treated as approval**

   **Location:** [scripts/mine/llm.mjs:465](../scripts/mine/llm.mjs:465), [line 482](../scripts/mine/llm.mjs:482), [line 490](../scripts/mine/llm.mjs:490).

   **Evidence:** `!!r.oneAnswer`, `!!r.levelOk`, and `!!r.skillOk` convert the string `"false"` to true. Missing `appropriate` also passes. A read-only reproduction substituting those string values into an otherwise passing work record still passed every gate. Separately, **85 published items** have no saved distractor review; the code explicitly allows this.

   **Impact:** “Every gate passes” can mean that a check was omitted or its rejection was misinterpreted.

   **Fix:** Validate model responses against a strict schema before saving approval. Require literal booleans, complete question coverage, and one review for every distractor. Re-review legacy records missing required fields.

7. **High — Re-mining can attach cached questions to different passage text**

   **Location:** [scripts/mine/mine.mjs:284](../scripts/mine/mine.mjs:284), [line 331](../scripts/mine/mine.mjs:331); [scripts/mine/llm.mjs:395](../scripts/mine/llm.mjs:395).

   **Evidence:** IDs are assigned by position after `spread()`. For candidates `[A,B,C,D]`, cap 2 selects `[A,C]`; cap 3 selects `[A,B,C]`. Thus numbered passage `002` changes from C to B. `MINE_T2_CAP` is configurable, but work caches are keyed only by passage ID and contain no passage hash. Completed work is reused without reviewing the new text.

   **Impact:** Old keys, evidence IDs, and approvals can be published against unrelated passages.

   **Fix:** Use stable source locations or content-derived IDs. Bind every cached stage to passage, prompt, and graph hashes; invalidate dependent stages when those inputs change.

8. **High — The documented pair output is incompatible with the app loader**

   **Location:** [scripts/mine/llm.mjs:563](../scripts/mine/llm.mjs:563); [src/engine/items.ts:445](../src/engine/items.ts:445).

   **Evidence:** Collection writes paired passages as `{ ..., texts: [...] }`, without `paragraphs`. The app unconditionally executes `p.paragraphs.map(...)`. A pair whose target is available therefore throws; `compare.two-texts@T2` is already available. Pair evidence also uses `a-s...`/`b-s...`, while the loader builds only unprefixed sentence IDs. The empty `pairs.json` currently hides this incompatibility.

   **Impact:** Using the advertised pairing workflow can break bank construction rather than unlock cross-text practice.

   **Fix:** Implement a shared single/pair passage schema and loader, preserving sections, evidence prefixes, and both sources. Add a published-pair integration fixture.

9. **Medium — Valid graph migrations still fail validation against obsolete IDs**

   **Location:** [scripts/mine/llm.mjs:379](../scripts/mine/llm.mjs:379), [line 522](../scripts/mine/llm.mjs:522).

   **Evidence:** `verdicts()` checks the raw skill against current `NODES` before `mapTarget()` runs. A reproduction mapping an obsolete ID to valid `details.find-stated@T0` returned a successful rename while `codeProblems()` returned `skill not at this band`. Mapping never clears that failure. Archived runs can be discarded before mapping is attempted.

   **Impact:** The documented rename/removal workflow loses otherwise valid questions when an old node actually disappears.

   **Fix:** Resolve the target before graph-dependent validation, then validate its band and skill fit. Preserve the raw target separately for audit.

10. **Medium — Retries discard retags, leaving archived questions unrecoverable**

    **Location:** [scripts/mine/llm.mjs:675](../scripts/mine/llm.mjs:675), [line 608](../scripts/mine/llm.mjs:608).

    **Evidence:** Retry destructuring explicitly removes `retag`, and the archived record omits it. `--retag` visits only current `w.writer.questions`, never `previous`. In the saved results, **44 archived items pass every ordinary gate but fail solely because they need a retag**, including `mcguffey-eclectic-primer-t2-004-r1-q2`.

    **Impact:** Retrying one failed question can remove previously usable questions from other skills.

    **Fix:** Preserve retag metadata in archived runs and make migration traverse every retained run.

11. **Medium — Migration ignores the recorded graph version**

    **Location:** [scripts/mine/llm.mjs:403](../scripts/mine/llm.mjs:403), [line 525](../scripts/mine/llm.mjs:525); [scripts/mine/nodemap.mjs:12](../scripts/mine/nodemap.mjs:12).

    **Evidence:** Work records store `graphVersion`, but mapping never consults it. A newly generated version-2 `characters.sequence-cause@T2` question is still treated as requiring the old split migration. **91 published version-2 items** have targets covered by split mappings and require retags to pass that mapping.

    **Impact:** Current questions incur unnecessary model calls and can be withheld or reassigned by migrations intended for older semantics.

    **Fix:** Version migrations explicitly and apply only those newer than the work record’s graph version.

12. **Medium — Retried duplicates count as additional coverage and open skills prematurely**

    **Location:** [scripts/mine/llm.mjs:521](../scripts/mine/llm.mjs:521); [src/engine/items.ts:431](../src/engine/items.ts:431).

    **Evidence:** Previous and current questions receive different IDs without deduplication. The bank contains **23 duplicate groups** sharing passage, target, and normalized prompt. `central.main-idea@T5` reaches its eight-item opening threshold with only seven distinct passage/prompt combinations; two ask the same question on `lincoln-speeches-and-letters-t5-013`.

    **Impact:** Generation retries masquerade as broader practice coverage and increase repeated-question exposure.

    **Fix:** Deduplicate retained revisions before publication and count distinct assessments—and passage diversity—when opening or retiring skill content.

13. **Medium — Reading band is incorrectly used as the learner’s age**

    **Location:** [scripts/mine/llm.mjs:261](../scripts/mine/llm.mjs:261), [line 302](../scripts/mine/llm.mjs:302); [scripts/mine/mine.mjs:216](../scripts/mine/mine.mjs:216).

    **Evidence:** Appropriateness prompts assume T4 readers are 9–11 and T7 readers are 16–18. The violence filter stops after T3. Published T4 passage `grimms-fairy-tales-t4-010` includes orders to “cut him down and stab him” and a sword wound, with `appropriate: true`.

    **Impact:** A younger student progressing by demonstrated reading ability receives content screened for an assumed older age.

    **Fix:** Separate content maturity from reading difficulty. Screen against the youngest supported audience or record independent content restrictions without imposing grade gates on skill progression.

14. **Medium — “Modern spelling” replacements introduce grammatical errors**

    **Location:** [scripts/mine/mine.mjs:113](../scripts/mine/mine.mjs:113).

    **Evidence:** Unconditional replacements turn `every one` into `everyone` and `any one` into `anyone`. Published passages `old-granny-fox-t1-024` and `old-granny-fox-t3-002` consequently read “she ached in everyone of her old bones.” `burgess-bird-book-t2-029` contains “on anyone of those branches.”

    **Impact:** The reading-and-writing app teaches errors introduced by its own cleaner while describing the passages as the author’s wording.

    **Fix:** Remove these replacements or apply context-sensitive rules that preserve constructions such as “every one of.” Regenerate and invalidate affected cached work.

15. **Medium — Passage segmentation retains unresolved context and missing illustrations**

    **Location:** [scripts/mine/mine.mjs:118](../scripts/mine/mine.mjs:118), [line 209](../scripts/mine/mine.mjs:209).

    **Evidence:** The standalone check recognizes only a fixed set of opening words. Published T0 passages include “Long ago it sprang up from a small nut,” “No, John, she likes to be in the pond,” and “First she scrubbed their faces (this one is Moppet).” Their antecedents—and the illustration needed by “this one”—are absent. Model screening asks about appropriateness, not contextual completeness.

    **Impact:** Beginning readers must process unexplained references precisely where the app promises small, understandable steps.

    **Fix:** Add an explicit standalone-context review covering references anywhere in the excerpt and dependence on illustrations. Expand to complete source context or reject the excerpt.

16. **Medium — Question readability is diluted by short answer choices**

    **Location:** [scripts/mine/llm.mjs:367](../scripts/mine/llm.mjs:367).

    **Evidence:** `wordingFk()` divides total words by five prompt/choice entries, averaging short options into a long stem. A 28-word monosyllabic T2 stem plus four two-word choices produces FK **−0.98**, while that stem alone produces **7.13**. The reproduction passed both code and length checks. Passage mining itself limits T2 sentences to 22 words.

    **Impact:** A question can impose a substantially harder reading demand than the passage it assesses, distorting progression.

    **Fix:** Check stems and choices separately, enforce per-sentence limits, and avoid using a combined average as the sole wording-level gate.

17. **Medium — A writer-supplied lure label disables the word-giveaway check**

    **Location:** [scripts/mine/checks.mjs:33](../scripts/mine/checks.mjs:33).

    **Evidence:** Any lure labeled `word-match` suppresses the overlap check. Using the test’s beaver passage, the answer “sticks and mud” is correctly flagged against unrelated alternatives. Changing only the label of “stones and sand” to `word-match` removes the failure, although that choice shares no distinctive passage words.

    **Impact:** An incorrect model annotation can admit questions answerable by surface word matching.

    **Fix:** Compute actual overlap for every choice. A label should never override an observable property without verifying it.

18. **Medium — Public-domain attribution is asserted without requiring provenance evidence**

    **Location:** [scripts/mine/mine.mjs:303](../scripts/mine/mine.mjs:303), [line 337](../scripts/mine/mine.mjs:337); [scripts/mine/llm.mjs:582](../scripts/mine/llm.mjs:582).

    **Evidence:** Mining accepts the manifest’s local file and Gutenberg ID, constructs a Gutenberg URL, and later emits “All public domain in the USA.” It never requires a rights determination or verifies that the input bytes belong to the cited edition. The source test checks URL shape only.

    **Impact:** A mistaken corpus entry can acquire authoritative-looking attribution without satisfying the real-public-domain-text requirement.

    **Fix:** Require upstream provenance records containing edition identity, rights evidence, and source checksums; verify them before mining. Do not manufacture an unconditional rights assertion from an ID alone.

19. **Medium — Checkpoints and published artifacts are overwritten non-atomically**

    **Location:** [scripts/mine/llm.mjs:397](../scripts/mine/llm.mjs:397), [line 555](../scripts/mine/llm.mjs:555), [line 567](../scripts/mine/llm.mjs:567).

    **Evidence:** Every checkpoint directly overwrites its JSON file. Resume and collection parse those files without corruption recovery. Publication separately overwrites `items.json`, `SOURCES.md`, and `bank.json`.

    **Impact:** An interruption during a write can destroy an expensive checkpoint; interruption between publication writes leaves mutually inconsistent artifacts.

    **Fix:** Write and validate temporary files, then atomically rename them. Publish related artifacts as one versioned generation and retain recoverable checkpoints.

20. **Low — Coverage reports skills as unavailable when the app opens them**

    **Location:** [scripts/mine/coverage.mjs:50](../scripts/mine/coverage.mjs:50).

    **Evidence:** Coverage reads static `n.available`, without the bank’s eight-item activation step. The report contains **21 nodes marked unavailable despite at least eight passed items**. For example, `details.find-stated@T2` shows 36 passed items but “no (coming later).”

    **Impact:** The report used to prioritize mining misrepresents which progression paths students can actually access.

    **Fix:** Share availability computation between the app and coverage generator, and derive it from the published bank.

21. **Low — Rate-limit handling can increase concurrency beyond the configured ceiling**

    **Location:** [scripts/mine/llm.mjs:123](../scripts/mine/llm.mjs:123).

    **Evidence:** On a limit error, `slots = Math.max(2, Math.floor(slots / 2))`. With `--calls 1 --max-calls 1`, a reproduced limit response changes concurrency from **1 to 2**, exceeding the requested maximum.

    **Impact:** The backoff mechanism can increase pressure on an already limited subscription and defeat an operator’s explicit concurrency constraint.

    **Fix:** Permit a minimum of one slot, clamp every adjustment to `max`, and validate initial concurrency against that ceiling.

## Slice 5: UI/UX for a 6-year-old through an SAT-taking teen

### 1. High — Any child can enter and erase another child’s profile

**Evidence:** [Profiles.tsx:84](../src/components/Profiles.tsx:84) opens a profile directly on click; the switcher does the same at line 146. Reset and deletion require only typing the displayed name at lines 178 and 194. [App.tsx:144](../src/App.tsx:144) confirms switching only when a session is running; it never verifies identity.

**Impact:** On a shared school device, accidental or deliberate switching mixes children’s mastery evidence and XP. Any child who can copy a name can destroy another child’s progression.

**Fix:** Bind school profiles to authenticated student identities. Put profile management, reset, and deletion behind an adult-controlled boundary.

### 2. High — One-question sessions allow XP farming by guessing

**Evidence:** The early-exit button at [SessionView.tsx:203](../src/components/SessionView.tsx:203) finalizes any session. [xp.ts:114](../src/engine/xp.ts:114) awards a minimum 1-point perfect-session bonus and rounds the final payout. Executing the actual session functions with item `find-stated-tzvay0` produced:

```text
8 active seconds; one correct answer; expected work = 26 seconds
accuracy = 100%; rapid = false; bonus = 1; awarded XP = 1
```

**Impact:** Guess once, exit, restart: winning guesses earn XP, while losing sessions cannot reduce subsequent payouts. A four-choice random guess wins one quarter of these sessions. The rounded successful payout also represents 7.5 XP per active minute despite the nominal four-point cap.

**Fix:** Evaluate eligibility across session boundaries, remove the minimum per-session bonus, preserve fractional credits, and require meaningful evidence before settling XP.

### 3. High — Developer controls are exposed in the normal student app

**Evidence:** [App.tsx:210](../src/App.tsx:210) renders `DevPanel` unconditionally. [DevPanel.tsx:174](../src/components/DevPanel.tsx:174) exposes “Start a 1-minute session”; line 187 exposes progress reset behind an ordinary browser confirmation. Starting the shortcut calls `start(1)`, which replaces `app.session` without finishing the previous run.

**Impact:** A student can discard a running session, bypass normal duration choices, or erase progress through a supposedly developer-only panel. These controls survive production builds.

**Fix:** Exclude the panel and callbacks from student builds, or require an authenticated educator mode. Finalize any existing session before replacing it.

### 4. High — Switching readers attributes the previous reader’s remaining time to the next child

**Evidence:** [App.tsx:107](../src/App.tsx:107) calls `switchReader`, which changes the adapter’s learner before React unmounts the old session. That unmount calls `t.stop()` at [SessionView.tsx:62](../src/components/SessionView.tsx:62), flushing its pending window. [mock.ts:32](../src/timeback/mock.ts:32) uses the adapter’s **current** learner.

Executing this sequence produced an Alice `ActivityEvent` followed by a Bob `TimeSpentEvent` containing Alice’s run ID and five active seconds.

**Impact:** TimeBack receives conflicting ownership for one run. Completion also uses the last saved heartbeat rather than the timer’s final total.

**Fix:** Stop and flush the outgoing timer, save its final time, and finish its session before changing learner identity. Bind each timer’s reporter to an immutable actor.

### 5. High — Early readers must decode the instructional UI without audio support

**Evidence:** [SessionView.tsx:147](../src/components/SessionView.tsx:147) presents the skill explanation as text followed by “Got it.” Questions, answers, and corrective instructions are also text-only at lines 163–186. [Passage.tsx:18](../src/components/Passage.tsx:18) supplies “Look at the highlighted sentence and try again.” There is no speech synthesis, audio playback, or read-aloud control in the reviewed interface.

The opening item’s passage is only “Ann has a fan.” Its surrounding interface requires substantially more reading.

**Impact:** A beginning reader can understand the passage yet need adult help to operate the learning loop or understand remediation.

**Fix:** Provide spoken instructions, tips, and feedback with large replay controls. If passage or answer narration is offered, record that assistance separately from independent-reading evidence.

### 6. High — The question UI serves 98 two-choice questions

**Evidence:** [SessionView.tsx:165](../src/components/SessionView.tsx:165) renders whatever `q.choices` contains. Building the actual bank yielded **4,937 four-choice items and 98 two-choice items**, including 31 mined items; none of the two-choice items were retired. Example: `said-or-figured-1pmqw6a` offers only “The story said it” and “We figured it out.” [items.ts:449](../src/engine/items.ts:449) explicitly constructs this binary layout.

**Impact:** This directly violates the four-choice requirement and changes chance success from 25% to 50%.

**Fix:** Rewrite binary questions into valid four-option tasks and reject any non-four-choice item at bank ingestion.

### 7. High — Correct-answer explanations disappear after 1.1 seconds

**Evidence:** [SessionView.tsx:9](../src/components/SessionView.tsx:9) sets `AUTO_NEXT_MS = 1100`; lines 94–98 advance automatically after a first-try correct answer. The explanation appears at line 181. A manually controlled “Next” exists only after a miss.

**Impact:** Neither a six-year-old nor a teen reading a substantial SAT explanation can reliably read it in 1.1 seconds. A lucky correct guess receives almost no instruction, and screen-reader feedback can disappear before it finishes.

**Fix:** Keep explanations visible until an explicit Next action. Make any automatic advance optional and adjustable.

### 8. High — Quiet reading is recorded as inactivity after one minute

**Evidence:** [SessionView.tsx:37](../src/components/SessionView.tsx:37) uses `FocusTimer` for session completion. [focus.ts:28](../src/engine/focus.ts:28) recognizes only pointer and keyboard activity; line 49 stops counting after 60 seconds without input. Executing its actual `second()` logic for 180 visible seconds without input returned **59 active seconds and 121 inactive seconds**.

**Impact:** A child carefully reading a difficult passage loses learning minutes and XP capacity. The chosen session takes longer than promised, while moving a mouse keeps time accruing.

**Fix:** Use passage-aware inactivity handling that allows sustained reading, include scrolling, and show an explicit pause/check-in state when attention is uncertain.

### 9. High — Mobile question transitions can leave the next passage above the viewport

**Evidence:** [styles.css:159](../src/styles.css:159) switches to one column and removes the passage’s height limit and sticky positioning. The page becomes the scrolling surface. However, [SessionView.tsx:68](../src/components/SessionView.tsx:68) resets only `.passage.scrollTo({ top: 0 })`. After a miss, line 82 instead scrolls the whole page toward highlighted evidence.

**Impact:** A student answering below a long passage can remain far down the page when the next passage loads, missing its beginning. A wrong answer can also move the question, choices, and feedback offscreen.

**Fix:** Manage scrolling according to the active layout: position the document at new passages on mobile and provide a clear return-to-question control after showing evidence.

### 10. Medium — Taking a break reduces the learning credit for a correct answer

**Evidence:** [SessionView.tsx:105](../src/components/SessionView.tsx:105) measures answer time using `Date.now() - shownAt.current`; visibility changes do not suspend that clock. [session.ts:187](../src/engine/session.ts:187) marks answers taking more than four times expected duration as slow. [learner.ts:58](../src/engine/learner.ts:58) then reduces correct-answer evidence to `0.7`.

For the 26-second opening item, five seconds reading plus a five-minute hidden-tab break exceeds the 104-second slow threshold.

**Impact:** A normal break changes the learner model even though the focused timer correctly excludes the hidden time.

**Fix:** Measure active question-reading time separately from wall-clock time, and suspend it during breaks, hidden tabs, and modal interruptions.

### 11. Medium — The live XP counter presents provisional points as earned

**Evidence:** [SessionView.tsx:33](../src/components/SessionView.tsx:33) sums correct-answer XP without applying session eligibility, bonuses, or caps, then displays it as “XP this session.” [Summary.tsx:53](../src/components/Summary.tsx:53) displays the final payout. A computation with seven correct one-minute items out of ten gives **7 live XP → 0 final XP**.

**Impact:** The app celebrates gains and then removes them after ordinary learning mistakes. The eligibility explanation appears only afterward.

**Fix:** Clearly label unsettled XP and explain its status during the session. Use the same calculation for the live estimate and final result.

### 12. Medium — New questions are not announced or focused for assistive technology

**Evidence:** [SessionView.tsx:75](../src/components/SessionView.tsx:75) resets timing on question changes but performs no focus management. The prompt at line 163 is an ordinary paragraph outside a live region. Correct answers disable all choices before automatic advancement; after a corrected answer, the focused Next button disappears.

**Impact:** Keyboard and screen-reader users can lose their position or encounter replacement answer buttons without knowing the new prompt or whether the passage changed.

**Fix:** Move focus to a programmatically focusable question heading on each item transition and announce new-passage versus same-passage changes.

### 13. Medium — Corrective evidence is communicated only visually

**Evidence:** [Passage.tsx:54](../src/components/Passage.tsx:54) marks evidence using only a CSS class on a plain span. Table evidence likewise uses classes at lines 124–132. Yet [SessionView.tsx:176](../src/components/SessionView.tsx:176) tells the student to use the highlighted material.

**Impact:** A screen-reader user receives the instruction but cannot identify which sentence or cell became the clue. Color-dependent highlighting also weakens the correction in forced-color displays.

**Fix:** Expose the relevant clue as labelled text associated with the feedback, including table row/column names, and add a non-color visual marker.

### 14. Medium — “Modal” confirmations leave background controls and session advancement active

**Evidence:** The dialogs at [SessionView.tsx:200](../src/components/SessionView.tsx:200) and [App.tsx:196](../src/App.tsx:196) set `aria-modal="true"` but implement neither a focus trap nor an inert background. They have no Escape handling or explicit focus restoration. The auto-next effect at SessionView line 95 does not check whether a confirmation is open.

**Impact:** Keyboard users can tab into obscured controls. A question can change underneath a child deciding whether to stop or switch readers.

**Fix:** Use a properly managed modal dialog with trapped/restored focus and suspend question advancement while it is open.

### 15. Medium — A failed harder question can raise the displayed reading level

**Evidence:** [Summary.tsx:89](../src/components/Summary.tsx:89) labels its bar “Reading level.” Its `bandAfter` comes from `highestBandWorked`, whose only condition is `seenTarget > 0` at [srs.ts:346](../src/engine/srs.ts:346). Supplying a T7 target with one exposure and zero correct answers returns `T7`.

**Impact:** A failed placement probe can fill additional grade bands and imply progress that the student has not demonstrated. This makes readiness toward SAT difficult to assess.

**Fix:** Base the level display on demonstrated attainment, or explicitly label this metric “Hardest text tried” and show mastery separately.

### 16. Medium — The skill meter reaches 100% before mastery requirements are satisfied

**Evidence:** [SkillMap.tsx:375](../src/components/SkillMap.tsx:375) renders `v.fill` as the learning meter. [view.ts:29](../src/graph/view.ts:29) calculates it using `correct / 3` and predicted success. Actual evidence requirements are five correct answers across two passages plus a confidence threshold at [srs.ts:74](../src/engine/srs.ts:74). Calling `nodeView` with three correct answers, one passage, and predicted success `0.9` returns `fill: 1`.

**Impact:** The meter can look finished while the skill remains “Learning,” with no explanation of the remaining work.

**Fix:** Derive progress from the actual mastery criteria, including passage diversity and confidence, and explain what remains.

### 17. Medium — The map describes optional dependencies as mandatory prerequisites

**Evidence:** [SkillMap.tsx:50](../src/components/SkillMap.tsx:50) counts all non-track prerequisites without checking `gate` or whether they are satisfied. Line 365 announces “needs … more skills first.” For `details.find-stated@T0`, the graph contains only `words.same-meaning@T0` with weight `0.3`, `gate: false`; its actual gating prerequisite list is empty.

**Impact:** A starting skill can simultaneously appear ready and claim another skill must come first. Completed prerequisites are also described as still needed.

**Fix:** Distinguish supporting relationships from unsatisfied gating prerequisites. Only the latter should receive “needs first” language.

### 18. Medium — The child’s progress map opens with tiny text and hundreds of controls

**Evidence:** The current graph contains **242 nodes** in a **2,466 × 2,678** layout. [SkillMap.tsx:133](../src/components/SkillMap.tsx:133) opens narrow displays at 80% zoom. With [SkillMap.css:58](../src/components/SkillMap.css:58), that means **10px node text** and **33.6px-high targets**. Selected-map and “What’s next” modes reduce other nodes to 30% opacity at lines 88–93; muted text on the light map then has approximately **1.51:1 contrast**. The legend disappears on mobile at line 134.

**Impact:** Understanding progress requires reading a dense technical graph, interpreting unexplained symbols, and navigating very small controls—especially difficult for the youngest readers.

**Fix:** Default to a readable local view of current skills and recent achievements. Keep the full graph optional, preserve legible contrast, and retain accessible status explanations.

### 19. Medium — The session header cannot fit narrow phones

**Evidence:** [styles.css:63](../src/styles.css:63) gives `.lesson-title` a `200px` minimum width. The header has `20px` left padding and later receives `170px` right padding at line 264. That requires at least **390px before the session meters are considered**. The mobile rules never remove these constraints. The profile name is independently fixed at the top-right.

**Impact:** At 320–375px viewport widths, the title cannot fit the available content width, forcing overflow into the space reserved for profile and session controls.

**Fix:** Use a responsive header grid, remove the fixed profile reservation on small screens, and allow the title and meters to occupy separate full-width rows.

### 20. Medium — Multi-series charts omit the information needed to identify their bars

**Evidence:** [Passage.tsx:184](../src/components/Passage.tsx:184) draws each series in a different color but renders no legend or direct series labels. Nine bank items use multi-series charts. Item `charts-maps-si09nb` plots unemployment for **2019, 2020, and 2024**, but the chart never associates those years with colors. Lines 173 and 196 also skip category labels; for this table, only every third category is labelled.

**Impact:** The chart cannot be independently interpreted without reconstructing its meaning from the table. That undermines the quantitative-reading skills needed for SAT preparation.

**Fix:** Render explicit series labels and all category names, using wrapping or an appropriate layout. Add patterns or other non-color distinctions.

## Slice 6: Overall product versus goal

### 1. Critical — Ten of eleven SAT question types have no usable T7 items

**Location:** [items.ts:426](../src/engine/items.ts:426), [graph.ts:58](../src/graph/graph.ts:58), `src/content/mined/bank.json`, `src/content/data/bank.json`.

**Evidence:** Loading the actual bank produces **5,035 items but only 58 available nodes out of 242**. T6 has 26 items, all on charts or quantitative evidence. T7 has:

| SAT question type | Usable T7 items |
|---|---:|
| Central Ideas and Details | 0 |
| Command of Evidence: Textual | 0 |
| Command of Evidence: Quantitative | 20 |
| Inferences | 0 |
| Words in Context | 0 |
| Text Structure and Purpose | 0 |
| Cross-Text Connections | 0 |
| Rhetorical Synthesis | 0 |
| Transitions | 0 |
| Boundaries | 0 |
| Form, Structure, and Sense | 0 |

The 416 T7 excerpts in `stats.json` are not 416 usable exercises: **none appears in the loaded mined-question bank**. Grammar has zero items at *every* band. Moreover, [llm.mjs:259](../scripts/mine/llm.mjs:259) explicitly excludes `conventions` and `strategy` from generation.

**Impact:** Completing everything currently available cannot establish SAT Reading & Writing competence. Running more ordinary passage mining will not fill the grammar gap.

**Fix:** Drive authoring from a SAT coverage matrix with required item counts, difficulty ranges and prerequisites. Build dedicated conventions, transitions, synthesis and paired-text question generators. Test **loaded, schedulable content**, not merely SAT labels in the graph.

### 2. High — Several bridge skills cannot support mastery and timely review

**Location:** [srs.ts:74](../src/engine/srs.ts:74), [scheduler.ts:209](../src/engine/scheduler.ts:209), the node IDs below.

**Evidence:** Acquisition requires five correct answers across two passages; an item cannot repeat for 30 days. Counting targets **and components with weight ≥0.5** in the loaded bank:

| Node | Qualifying items | Distinct passages | Capacity problem |
|---|---:|---:|---|
| `words.context-clues@T3` | 4 | 4 | Cannot acquire on fresh items |
| `central.central-message@T3` | 5 | 5 | Requires perfection; leaves no review item |
| `central.main-idea@T3` | 7 | 6 | Minimal acquisition/review headroom |
| `structure.paragraph-roles@T3` | 7 | 7 | Minimal acquisition/review headroom |
| `central.main-idea@T5` | 8 | 6 | Little capacity for misses or remediation |

Five correct acquisition answers plus the minimum two successful delayed reviews already require **seven answers**, before misses or confidence requirements. At 80% acquisition accuracy, five successes take 6.25 attempts on average.

A direct check with extremely high ability estimates and all four T3 context-clue answers correct still returns `status: 'developing'`, `correct: 4`, `satisfied: false`. The existing perfect-reader simulation remains stuck on this node after 600 correct answers elsewhere.

**Impact:** Demonstrated competence is insufficient; content shortages impose a calendar wait or repeated memorized questions precisely at the grade 2–3 bridge.

**Fix:** Make node availability depend on acquisition, remediation and review capacity across distinct passages. Top up these nodes first; include a perfect-answer exhaustion test for every available node.

### 3. High — Missing prerequisite content is treated as satisfied knowledge

**Location:** [srs.ts:292](../src/engine/srs.ts:292), [items.ts:255](../src/engine/items.ts:255).

**Evidence:**

```ts
if (!n.available)
  return gates(n).every(q => satisfied(q.id, ...));
```

A read-only computation returned `satisfied('argument.claims-evidence@T7', ...) === true` with **no evidence on that skill**, after satisfying its available ancestral gates at T3–T5.

Data items explicitly name `argument.claims-evidence@T7` as a component, but `toItem()` removes unavailable components. The first T7 quantitative item consequently tracks quantitative/chart skills only.

**Impact:** Content absence silently becomes permission to advance and removes the missing skill from diagnosis. Pacing therefore does not consistently require demonstrated progression through the graph.

**Fix:** Represent “unassessed because content is missing” separately from “satisfied.” Require a validated equivalent assessment to bypass a prerequisite; preserve missing-component diagnostics.

### 4. High — “Mastered” has no defensible connection to a perfect SAT score

**Location:** [srs.ts:65](../src/engine/srs.ts:65), [model.ts:155](../src/engine/model.ts:155), [items.ts:578](../src/engine/items.ts:578).

**Evidence:** Development uses `DEVELOPED_P = 0.9` on a node’s **median item**, calculated with only that skill tagged. Confirmation checks successful review intervals; it does not require performance on the hardest items, mixed-domain transfer, or an unseen SAT assessment.

For scale—not as a score prediction—90% accuracy independently across the SAT’s 50 operational questions yields five expected errors and only `0.9^50 ≈ 0.00515` probability of all correct. The operational-question count comes from [College Board’s specifications](https://satsuite.collegeboard.org/k12-educators/about/alignment/reading).

**Impact:** Even fully populating the graph would leave no implemented criterion for the owner’s endpoint.

**Fix:** Separate instructional mastery from SAT readiness. Require repeated, unseen, timed assessments covering all domains and difficult items, and validate readiness against external SAT practice outcomes.

### 5. High — Most “SAT quantitative evidence” items do not assess evidence selection

**Location:** [items.mjs:500](../scripts/data/items.mjs:500), `data-river-swings-q2`, `data-fargo-snow-q2`, `data-nd-cass-q2`.

**Evidence:** Of the 20 T7 quantitative items, **13 cite only table cells**, including:

- “In how many months is Fargo’s average low below 20°F?”
- “About how many people did Cass County gain…?”
- “In which year was the average flow closest to 2,000…?”

Only seven ask for evidence supporting a passage claim. Even `data-river-swings-q1` explains: **“All four make the same point, so check the cells.”** Its distractors change numbers rather than evidence relevance.

The entire T7 bank uses seven passages and four underlying tables.

**Impact:** Five successful lookups can supply acquisition evidence for the same node intended to represent SAT quantitative reasoning. Repeated arithmetic on familiar datasets can masquerade as transfer.

**Fix:** Retag lookup/counting exercises as chart-reading prerequisites. Require separate evidence-selection mastery using numerically accurate distractors that differ in relevance, scope or support for the claim, across unfamiliar datasets.

### 6. High — The live product violates the real-public-domain-text-only requirement

**Location:** [items.ts:589](../src/engine/items.ts:589), [scheduler.ts:260](../src/engine/scheduler.ts:260), [SOURCES.md:26](../SOURCES.md:26).

**Evidence:** The loaded bank contains **2,910 template items and 422 retold items**. Of these, **2,187 remain non-retired across 21 targets**. SOURCES explicitly identifies retellings as new wording by Claude.

Retirement is also reversible in normal scheduling:

```ts
const current = pool.some(i => !i.retired && fresh(i, ...));
if (... || (item.retired && current)) continue;
```

Once current items are exhausted, retired synthetic content becomes eligible again. Some available targets, including `pov.said-vs-true@T0`, have no real-text target items.

**Impact:** Synthetic reading passages are part of normal instruction, not merely unused legacy files.

**Fix:** Enforce passage provenance as a hard bank-admission rule. Replace synthetic-dependent nodes with authentic excerpts before removing their fallback; expose any remaining content blockage explicitly.

### 7. High — The grade 2–3 transition still permits a threefold reading-load jump

**Location:** [items.ts:169](../src/engine/items.ts:169), [scheduler.ts:266](../src/engine/scheduler.ts:266), [mine.mjs:28](../scripts/mine/mine.mjs:28).

**Evidence:** Live mined passage medians rise from **73 words at T2 to 167 at T3**. Running the existing simulator with `makeLearner(4.5, 101)` produces consecutive new-work questions:

| Item | Band | Passage words | Difficulty |
|---|---|---:|---:|
| `key-details-4smv4g` | T2 | 61 | 0.881 |
| `key-details-20jn39` | T3 | 181 | 1.327 |

That is **2.97× the text**, but only a 0.446 difficulty increment, comfortably inside `MAX_STEP_B = 1.5`.

Length is normalized against each band’s typical length and capped at ±0.3 logits. Additionally, the step restriction excludes reviews and its `lastNewB` state resets each session.

**Impact:** The smoothness test can pass while the child encounters the owner’s original problem: a sudden increase in reading burden.

**Fix:** Track demonstrated reading-load tolerance separately from question difficulty. Constrain increases in words, sentence complexity and evidence span across sessions; populate overlapping intermediate lengths.

### 8. High — Ninety-eight live questions have two choices

**Location:** [checks.mjs:12](../scripts/mine/checks.mjs:12), [items.ts:449](../src/engine/items.ts:449), `infer.said-or-figured@T2/T3`.

**Evidence:** Runtime bank counts are **98 two-choice items and 4,937 four-choice items**. The pipeline expressly permits two choices for this skill, and the loader preserves that exception.

**Impact:** This directly violates the four-choice requirement. It also doubles the chance-success rate for evidence used in progression.

**Fix:** Rewrite the task as four concrete interpretations or evidence judgments, with one supported answer. Reject every other choice count at generation, collection and runtime-bank validation.

### 9. High — There is no assessment of SAT timing or sustained performance

**Location:** [session.ts:14](../src/engine/session.ts:14), [session.ts:221](../src/engine/session.ts:221), [SessionView.tsx:174](../src/components/SessionView.tsx:174), [focus.ts:49](../src/engine/focus.ts:49).

**Evidence:** Sessions offer 5–25 minutes; time expiry is checked only after solving a question. Wrong answers receive highlighted evidence and retries. The clock stops counting focused time after 60 seconds without input. `strategy.on-the-clock` has no items.

The SAT uses two separately timed 32-minute modules totaling 54 questions. Its passages are short—25–150 words—so the missing preparation is chiefly sustained, independent performance under time pressure, not obsolete long-passage SAT practice. [College Board specifications](https://satsuite.collegeboard.org/k12-educators/about/alignment/reading), [passage format](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing).

**Impact:** Untimed or generously paced correctness can accumulate without demonstrating exam-speed accuracy or stamina.

**Fix:** Add engine-selected assessment sessions with module-length wall-clock timing, unseen items, no answer feedback until completion, and separate speed/accuracy evidence. Increase assessment duration based on demonstrated endurance.

### 10. High — Difficulty and the 80% target are not empirically calibrated

**Location:** [items.ts:71](../src/engine/items.ts:71), [items.ts:161](../src/engine/items.ts:161), [model.ts:126](../src/engine/model.ts:126).

**Evidence:** Difficulty is constructed from fixed constants: one logit per band, `+0.35` for inference, `+0.12` per close lure, and capped length/readability adjustments. Model updates change **learner estimates**, not item difficulties. No observed item calibration is consumed.

**Impact:** “80% predicted success” is a property of assumed coefficients. A systematically difficult or ambiguous question can lower the learner’s estimated skill and trigger remediation instead of being identified as a bad item.

**Fix:** Pilot with real learners and retain item-level response, timing and distractor data. Measure calibration by band and skill; estimate item difficulty and flag poor discrimination before trusting progression probabilities.

### 11. High — Missing quality checks are recorded as passes

**Location:** [llm.mjs:490](../scripts/mine/llm.mjs:490), item `mcguffey-second-reader-t0-042-q1`.

**Evidence:**

```js
const obvious = (r?.lures ?? []).filter(...);
gates.lures = obvious.length === 0;

gates.needsPassage = !np || !(...);
```

Auditing accepted mined items against their stored review runs found:

- **14 accepted items without a matching no-passage check.**
- **85 accepted items without a distractor-review array.**

The cited T0 item is present in the live bank and lacks both checks. Publication also has no required human approval stage; its acceptance decision is assembled from automated gates.

**Impact:** “Passed” does not consistently mean the promised review was performed. Children can accumulate mastery through giveaways or encounter defective distractors without an independent editorial safeguard.

**Fix:** Treat absent required results as pending/failure. Re-review affected items, preserve reviewer provenance, and require human approval for pilot content plus sampled audits thereafter.

### 12. High — The simulations can meet success metrics without learning

**Location:** [tests/helpers/sim.ts:34](../tests/helpers/sim.ts:34), [tests/helpers/sim.ts:77](../tests/helpers/sim.ts:77), [simulation.test.ts:26](../tests/simulation.test.ts:26), [pacing.test.ts:14](../tests/pacing.test.ts:14).

**Evidence:** Synthetic answers use the engine’s own conjunctive model. Learning is injected mechanically:

```ts
l.truth[item.target] += l.learnRate;
```

Re-running the weak learner, seed 101, for eight days × 20 questions:

| Simulated learning rate | Accuracy |
|---|---:|
| 0 | 84.375% |
| 0.005 | 84.375% |

The perfect-reader run reaches its first T7 item at index 380, but its T7 exposure covers **one question type**. The test accepts first exposure to a band as the climbing outcome.

**Impact:** These tests establish routing behavior under favorable assumptions; they do not establish learning, transfer or perfect-score readiness.

**Fix:** Retain them as engine tests. Add misspecified response models, forgetting, heterogeneous skill profiles and content-exhaustion cases. Evaluate learning through held-out pre/post assessments with real students.

### 13. Medium — Near-duplicate questions count as fresh evidence

**Location:** [items.ts:259](../src/engine/items.ts:259), [scheduler.ts:209](../src/engine/scheduler.ts:209), passage `mcguffey-fourth-reader-t3-002`.

**Evidence:** Two accepted items on the same passage and target ask:

- `...-r1-q2`: “What is this text mostly about?”
- `...-q3`: “What is this passage mainly about?”

Both identify rising and falling voice inflections and cite `s1–s4`. Different prompts/choices generate different runtime IDs. Freshness checks only that ID; mastery increments `correct` for each.

**Impact:** The seven-item T3 main-idea inventory includes repeated assessment of the same answer. A paraphrased question can remain eligible inside the nominal 30-day no-repeat window and inflate evidence.

**Fix:** Deduplicate by passage, target and evidence/answer meaning. Treat such variants as one assessment family for cooldown and acquisition credit.

### 14. Medium — Parent/teacher reporting cannot distinguish progress from exposure or diagnose stalls

**Location:** [srs.ts:343](../src/engine/srs.ts:343), [Summary.tsx:89](../src/components/Summary.tsx:89), [session.ts:321](../src/engine/session.ts:321), [DevPanel.tsx:11](../src/components/DevPanel.tsx:11).

**Evidence:** “Reading level” uses the highest band with `seenTarget > 0`, regardless of correctness. A wrong first T7 answer therefore produces T7 as the displayed band.

TimeBack completion sends aggregate XP, question counts and newly confirmed-unit count—not skill IDs, missing-content blocks or unresolved misconceptions. Detailed remediation is available only in the developer panel.

**Impact:** An adult can see a higher reading level or acceptable accuracy without knowing that the learner has a persistent skill gap or has exhausted its content.

**Fix:** Report attempted band separately from demonstrated mastery. Add a read-only adult dashboard with longitudinal skill evidence, content shortages, repeated remediation and intervention alerts; keep question selection with the engine.

### 15. Medium — A multiyear learning trajectory depends on one browser’s storage

**Location:** [store.ts:16](../src/engine/store.ts:16), [store.ts:24](../src/engine/store.ts:24), [timeback/mock.ts:78](../src/timeback/mock.ts:78).

**Evidence:** Learner state is stored in localStorage. Save failures are swallowed with the comment: “the state lasts for this tab only.” TimeBack is a mock with an in-memory event array and best-effort development-server logging; it is not a recoverable learner-state backend.

**Impact:** Device replacement, cleared browser storage or a silent save failure can erase years of demonstrated progression. The engine then lacks the evidence needed to choose appropriately.

**Fix:** Before sustained school use, add durable per-learner synchronization, backup/restore and visible save-failure handling. Preserve progress and assessment provenance across devices.

### Concrete roadmap

1. **Restore the hard contracts.** Require four choices, verified passage provenance and completed review gates. Stop treating unavailable prerequisites as demonstrated knowledge. Distinguish exposure from mastery in reporting.
2. **Make the grade 2–3 bridge viable.** Fill the five capacity gaps above, deduplicate assessment families, and provide enough fresh passages for acquisition, misses, remediation and reviews. Add reading-load progression checks across session boundaries.
3. **Validate instruction with a monitored pilot.** Add durable learner records and adult visibility. Human-review pilot items, collect response data, calibrate difficulty and measure improvement on unseen passages.
4. **Complete SAT coverage deliberately.** Populate every SAT type and its prerequisite chain, including dedicated grammar, synthesis and cross-text formats. Validate quantitative evidence separately from table lookup.
5. **Establish the endpoint.** Automatically schedule progressively longer assessments, culminating in unseen 54-question, two-module evaluations. Base readiness on repeated timed performance across all domains and external SAT validation—not reaching T7 or passing a graph-existence test.

---

# Appendix B: round 2 item audits

_Links in the T6/T7 audit point to files on branch `mine-t6t7`._

## Item audit: T0–T1

Examined **289/289 items**: 49 T0 and 240 T1, across 164 passages. **140 items have reportable defects**: 15 Critical, 74 High, 44 Medium, and 7 Low. Overlapping defect counts: **9 wrong or unsupported keys; 6 items with multiple defensible answers; 17 passage-free items; 20 skill mismatches; 46 broken-context/reference items; 14 misleading explanations; 14 wording/transcription defects; and 62 items forming 31 duplicate or near-duplicate pairs**. No harmful-content finding is asserted. Passage-free counts include the four standalone synonym questions under the requested rubric. These defects can penalize valid reading, reward guessing or memorization, and mismeasure progression. Every item has four choices, and every evidence ID resolves to an existing sentence.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `fifty-famous-people-t1-044-q1` | **Two explicitly correct answers.** The stem asks what the mother did according to her son. | “You have **saved your country**, but have **lost your son**!” Both clauses appear as choices. | Ask specifically what she saved, or replace the “lost her son” lure. |
| Critical | `aesop-for-children-t1-007-r1-q1` | **Two explicitly correct actions.** Nothing restricts the question to the first action. | “What did one do?” She set her foot on the log; later “they met horn to horn,” also a choice. | Ask what she did **first**, or replace the later-action lure. |
| Critical | `mcguffey-eclectic-primer-t0-025-q1` | **A synonym is marked wrong.** | Key: “Nat’s cap”; lure: “Nat’s hat.” A cap is a hat. | Replace the hat lure with a different object. |
| Critical | `mcguffey-first-reader-t0-033-q1` | **Three defensible descriptions of the same possession.** | “Tom has a big top”; choices include “a big top,” “a big toy,” and “a toy.” Under the ordinary toy sense of *top*, all apply. | Use distractors that are different possessions, not broader descriptions of the key. |
| Critical | `blacky-the-crow-t1-014-q2` | **Three answers identify the same referent.** | Displayed book title: *Blacky the Crow*. Choices for “him”: “Blacky,” “a bird,” “a crow.” | Use distinct characters as distractors. |
| Critical | `mcguffey-third-reader-t1-030-q2` | **Overlapping correct referents, compounded by a truncated passage.** | “The other boys were named Henry and James. As they walked…” Choices include “Henry and James,” “All the other boys,” and “The ones who walked.” | Restore the complete group introduction and use mutually exclusive referents. |
| Critical | `adventures-of-reddy-fox-t1-016-q2` | **The key reverses the passage’s tense-based chronology.** | “Everybody looked. Farmer Brown’s boy **had climbed out**…” Explanation: everybody looked “before the boy climbed out.” | Key the climbing as preceding the looking; explain the past perfect accurately. |
| Critical | `fifty-famous-people-t1-034-r1-q2` | **A temporal dummy pronoun is incorrectly assigned an antecedent.** | “It lacked only one minute till…” Key: “The clock.” Here *it* introduces the time remaining; it does not identify the clock. | Ask how much time remained, or select another original excerpt with a genuinely referential *it*. |
| Critical | `fifty-famous-people-t1-030-r1-q3` | **A description is keyed as the first event.** | “What happened first?” → “The baby was pretty.” “He began to draw” is the first narrated action. | Restore the missing drawer’s identity and ask about actual actions in order. |
| Critical | `adventures-of-johnny-chuck-t1-008-q1` | **A conditional accusation becomes an established fact.** | “**If** Jimmy Skunk has got your old home, it’s because…” Stem asks what Jimmy actually did. | Preserve the conditional in the stem: ask what explanation the speaker proposes **if** Jimmy has the home. |
| Critical | `fifty-famous-stories-retold-t1-014-r1-q3`<br>`fifty-famous-stories-retold-t1-014-q2` | **The narrator’s questions are attributed to the bow-man’s feelings without evidence.** The items also duplicate one another. | “What if the bow-man’s hand should tremble?” Neither sentence gives his thoughts, speech, or reaction. Both keys say he is worried. | Select surrounding original text that identifies whose worry is expressed; retain one supported question. |
| Critical | `mcguffey-first-reader-t1-004-r1-q2` | **The keyed sequence is not established.** | “The sun **is up**. The man **has fed**…” allows feeding before sunrise. The explanation relies on mention order. | Ask a stated-detail question, or use an excerpt that explicitly orders sunrise and feeding. |
| Critical | `fifty-famous-stories-retold-t1-003-q2` | **The key does not precede every plausible alternative.** | Sunset occurred before the vessel was “fairly out of the bay.” That permits **set sail → sunset → exit bay**, but “The ship set sail” is a lure. | Remove the sailing lure or replace this item with its revised counterpart, which compares sunset with leaving the bay. |
| Critical | `blacky-the-crow-t1-007-q2` | **The key strengthens “none better” into “better than everyone.”** The subject of the knowledge is also omitted. | “No one knows it better” permits ties; key: “He knows better than others.” Explanation: “better than anyone else.” | Use “Nobody knows it better than Blacky,” and restore what “this/it” refers to. |
| High | `blacky-the-crow-t1-029-q3` | **The requested pronoun is absent from the specified sentence.** | “In the first sentence, who is ‘he’?” First sentence: “Farmer Brown’s boy grinned more broadly than before.” | Refer to the **second** sentence and include that sentence in the evidence. |
| High | `mcguffey-third-reader-t1-030-q1` | **The passage ends at a dialogue label before the dialogue begins.** | “As they walked along, they talked as follows: Henry.” | Select a complete source excerpt and remove the orphaned speaker label. |
| High | `tale-of-tom-kitten-t0-001-q2` | **Missing illustration and antecedents; standalone synonym lookup.** | Entire passage: “First **she** scrubbed **their** faces (**this one is Moppet**).” No illustration identifies “this one.” “Scrubbed” → “Cleaned” needs no passage. | Include the original character introduction and referenced illustration, or choose a self-contained excerpt and context-dependent vocabulary question. |
| High | `mcguffey-eclectic-primer-t0-143-r1-q1`<br>`mcguffey-first-reader-t0-071-q1` | **The excerpt supplies no referent for its central participants.** The second answer is an unresolved location. | Entire passages: “See **them** at their play”; “Jip is with **them**.” Key to “Where is Jip?”: “with them.” | Include the source sentence identifying the group. |
| High | `blacky-the-crow-t1-003-q1`<br>`blacky-the-crow-t1-003-q2`<br>`blacky-the-crow-t1-003-q3` | **The central object has been cut away.** Questions reward repeating an unidentified quantity. The third explanation also exposes invisible IDs. | “Perhaps there would be **three**!” Three what? Explanation refers to “s1” and “s2,” which the passage UI does not display. | Include the original sentence identifying what is counted; replace IDs with ordinary sentence references. |
| High | `burgess-animal-book-t1-026-r1-q1` | **No actual subject survives extraction.** | “Some of **them** are very large… Each year **they** have been added to.” Stem calls them “these items,” without identifying them. | Extend the excerpt to include the noun that *them/they* replaces. |
| High | `burgess-animal-book-t1-059-r1-q1`<br>`burgess-animal-book-t1-059-q3` | **Both the animal and place are missing; the inference question adds another undefined pronoun.** | “On **this he** often climbs out…”; “How does **he** feel about **it**?” | Restore the source introduction identifying the animal and resting place. |
| High | `old-granny-fox-t1-032-q1`<br>`old-granny-fox-t1-035-r1-q1` | **The tested proposition has been removed.** | First key: “Do it,” from “we can do it.” Second excerpt: “Of course not. **He** took care that **they** should have **no chance**.” | Include the actual proposed action and participants; reject excerpts whose answers merely repeat unresolved pronouns. |
| High | `mcguffey-third-reader-t1-012-q1`<br>`mcguffey-third-reader-t1-012-q2`<br>`mcguffey-third-reader-t1-012-q3` | **Missing observer and missing object undermine the whole event sequence.** | “Not seeing **it, he** grew uneasy.” Neither referent is supplied. The retelling key repeats “He didn’t see it.” | Include the source introduction identifying the observer and what he expected to see. |
| High | `mcguffey-third-reader-t1-005-r1-q2`<br>`mcguffey-third-reader-t1-005-q3` | **Reaction to an omitted question; missing object of “any.”** The questions are near-duplicates. | “Rose. Why, father, **what a question!** … if I could not get **any**.” | Include the father’s question and its subject; retain one reaction question. |
| High | `burgess-animal-book-t1-012-r1-q2`<br>`burgess-animal-book-t1-012-r1-q3`<br>`burgess-animal-book-t1-012-q1`<br>`burgess-animal-book-t1-012-q2` | **The person Johnny reacts to is omitted.** Two feeling items duplicate each other; the narrator item has a tautological key. | “I should like to see **him**. Does **he** look like me?” No antecedent. “Who tells…?” → “A storyteller.” | Restore the introduction; retain one feeling item and replace generic narrator choices with meaningful viewpoint alternatives. |
| High | `mcguffey-eclectic-primer-t1-011-r1-q2`<br>`mcguffey-eclectic-primer-t1-011-q1`<br>`mcguffey-eclectic-primer-t1-011-q2` | **The rescue excerpt omits its main participant and location.** The revised inference stem also supplies its complete evidence. | “As **he** got up… Watch sprang **in** to save **him**.” Revised stem repeats “Watch sprang in to save him.” | Include the original setup identifying the person and water; remove the decisive action from the question stem. |
| High | `adventures-of-peter-cottontail-t1-012-r1-q2`<br>`adventures-of-peter-cottontail-t1-012-q2` | **The dialogue’s entire subject is absent; the two items are duplicates.** | “I should think you did!” and “getting ready for winter **that way**” have no supplied antecedent. | Include the preceding description of winter preparation and retain one question. |
| High | `burgess-bird-book-t1-050-r1-q2`<br>`burgess-bird-book-t1-050-q2` | **A conditional starvation remark loses its explanatory context.** Both questions then ask the same happy-feeling inference. | Dotty laughs: “Cousin Chippy **would starve to death**.” The excerpt supplies no condition or explanation. | Select a complete, age-appropriate excerpt containing the explanation; retain one item. |
| High | `burgess-bird-book-t1-057-r1-q3`<br>`burgess-bird-book-t1-057-q2` | **Pronoun-reference questions lack the antecedent they are supposed to test.** They are also near-duplicates. | “Those funny bills… No one could ever mistake **it** for any other bird.” No bird is introduced before *it*. | Restore the sentence naming the bird and retain one reference question. |
| High | `fifty-famous-people-t1-016-q1`<br>`fifty-famous-people-t1-016-q2` | **The passage omits who is moving, who speaks, and why.** “Excited” cannot be reliably distinguished from alarm using this fragment. | “Away **they** went…” followed only by “Up! up!” | Include the original riders, speaker, and situation before asking about feelings. |
| High | `fifty-famous-people-t1-030-r1-q2`<br>`fifty-famous-people-t1-030-q3` | **The omitted drawer creates a misleading apparent antecedent.** The smile question is also passage-free. | “How pretty **the baby** was! **He began to draw.** The baby… did not wake up.” Stem supplies “the baby’s smile.” | Restore the person drawing; ask about the baby’s feeling without naming the smile in the stem. |
| High | `fifty-famous-people-t1-052-q3` | **The key invents the protagonist’s age.** | Passage contains only “he/his”; key and explanation repeatedly call him “the boy.” | Include the source identification, or use an age-neutral narrator answer. |
| High | `old-granny-fox-t1-043-q1`<br>`old-granny-fox-t1-043-q2`<br>`old-granny-fox-t1-043-q3` | **The group central to every question is absent.** | “Granny continued to crowd **them**… one of **them** stretched out her head.” | Include the original sentence introducing the animals being crowded. |
| High | `burgess-animal-book-t1-027-q2` | **The dialogue has two missing referents, while the stem gives away the answer.** | “Where should **he** get **it**…?” Stem asks what Mother Nature’s “smile” shows; key: happy. | Restore the preceding exchange and remove “smile” from the stem. |
| High | `burgess-bird-book-t1-006-q1` | **The excerpt withholds the entire topic of its first sentence.** | “I will leave **that** for you to find out. Mrs. Bluebird certainly shows good sense.” No action or question explains either statement. | Include the source description of Mrs. Bluebird’s decision. |
| High | `burgess-bird-book-t1-021-r1-q1`<br>`burgess-bird-book-t1-021-q2` | **The observation causing Peter’s reaction is missing.** One key merely repeats the unresolved expression. | “Peter simply didn’t know what to make of **it**.” Key: “what to make of it.” | Include what Peter observed and ask a question with a substantive answer. |
| High | `mcguffey-eclectic-primer-t1-001-r1-q2`<br>`mcguffey-eclectic-primer-t1-004-q3`<br>`mcguffey-first-reader-t1-004-q3`<br>`mcguffey-first-reader-t1-030-q3`<br>`burgess-bird-book-t1-036-q3` | **Main-idea questions are credited as ordered retelling.** | Stems ask “main thing,” “mainly about,” or “main story.” All target `central.retell@T1`, defined as choosing main events **in order**. | Use original excerpts with event sequences and ordered retelling choices, or place these under a supported main-idea node at an appropriate band. |
| High | `aesop-for-children-t0-024-r1-q2`<br>`aesop-for-children-t0-024-q2` | **The skill requires distinguishing two characters’ feelings, but only one group is present.** The questions also duplicate each other. | Both ask how the Ants feel from “in disgust.” `characters.who-feels` requires keeping “two people’s feelings apart.” | Retag one as `details.find-stated@T0`; remove the duplicate. |
| High | `adventures-of-johnny-chuck-t1-016-q2`<br>`old-mother-west-wind-t1-002-r1-q1` | **Sequence questions are tagged as literal-detail questions.** | “What did he do **first**?” and “What did Johnny Chuck do **first**?” target `details.find-stated@T1`. | Retag as `characters.sequence@T1`; deduplicate the Johnny Chuck rest question against its revised version. |
| High | `adventures-of-johnny-chuck-t1-019-r1-q1` | **An inferred animal identity is labeled stated retrieval.** | Passage contains “Bow, wow,” but never “dog”; key: “A dog”; target: `details.find-stated@T1`. | Ask which sound is written, or use an appropriately tagged inference item. |
| High | `mcguffey-first-reader-t1-037-q2`<br>`adventures-of-reddy-fox-t1-012-r1-q2`<br>`fifty-famous-people-t1-059-r1-q3`<br>`mother-west-winds-children-t1-005-r1-q3` | **Character traits are credited as inferred feelings.** The money question is also answerable from its stem. | Keys: “kind,” “bossy,” “The person is kind,” “She was smart.” All target `infer.feelings-from-actions@T1`. Money stem: “What does giving money show?” | Ask for an unstated emotion supported by the actions, or replace with material suitable for an existing traits node. Remove the duplicate grandmother item. |
| High | `old-granny-fox-t1-014-r1-q2` | **A literal paraphrase of appearance is tagged as an inferred feeling.** | “His… face didn’t look **cruel**” → “He doesn’t seem **mean**.” | Retag as stated-detail or word-meaning work; do not credit feelings-from-actions mastery. |
| High | `aesop-for-children-t1-011-r1-q3` | **A desired action is tested under the feelings skill.** | Stem: “What did they want to **do**?” Key: “Get them off the hearth”; text: “How to get them was the question.” | Retag as stated detail or replace with an actual feeling inference; consolidate with `-q3`. |
| High | `fifty-famous-stories-retold-t1-032-r1-q2`<br>`fifty-famous-stories-retold-t1-032-q3` | **The supposedly inferred answer is explicitly stated twice.** The items are near-duplicates. | “**Bravely** they stood… **Bravely** they faced…” Both ask for “brave” under `infer.feelings-from-actions`. | Retag one as stated detail, or choose a source excerpt that conveys the feeling without naming it. |
| High | `old-granny-fox-t1-017-q2` | **A stated mental condition is treated as inference from actions.** | “Reddy didn’t know what to think or say” → “unsure.” Evidence is the direct description, not an action. | Retag as stated-detail comprehension or replace with an action-based feeling question. |
| High | `old-granny-fox-t1-024-r1-q2` | **Pain is explicitly stated, and normalization introduces a grammar error.** | “She **ached**” → “hurt,” tagged inferred. Passage: “in **everyone of** her old bones”; edit log explicitly changes “every one” to “everyone.” | Retag as stated detail and restore **every one of**. |
| High | `mcguffey-first-reader-t1-022-q1`<br>`fifty-famous-people-t1-001-q2`<br>`fifty-famous-stories-retold-t1-047-r1-q3` | **Choice categories reveal the key without the passage.** | Reading attire: glasses versus chair/hair/book. “His”: Mr. Lincoln versus them/tree/mud. “He”: Ralph versus sea/deck/ship. | Supply plausible alternatives of the same semantic and grammatical type so passage reference is necessary. |
| High | `adventures-of-johnny-chuck-t1-001-r1-q3`<br>`adventures-of-johnny-chuck-t1-008-r1-q2`<br>`blacky-the-crow-t1-029-q1`<br>`burgess-animal-book-t1-015-q1` | **The inference stem supplies the decisive evidence.** | Stem cues: “Why hadn’t he thought of that before?”, “snapped,” “grinned,” and “sparkle in Paddy’s eyes.” Keys: surprised, angry, happy, happy. | Ask the feeling without repeating the cue; retain only one item where a parallel version already exists. |
| High | `mcguffey-third-reader-t1-041-r1-q3` | **The key is a tautology rather than a viewpoint distinction.** | “Who tells the story?” → “The speaker.” This holds without reading the passage. | Offer meaningful alternatives such as a participating narrator versus an outside narrator. |
| High | `aesop-for-children-t0-056-q2`<br>`adventures-of-johnny-chuck-t1-015-q2`<br>`fifty-famous-stories-retold-t1-052-q2` | **Standalone vocabulary questions require no passage.** | “terror” → “Being very scared”; “nearer” → “Closer”; “safer” → “More safe.” | For passage-dependent assessment, use a context-dependent sense and plausible alternative senses; otherwise treat these explicitly as vocabulary drills. |
| Medium | `mcguffey-eclectic-primer-t0-028-r1-q1`<br>`mcguffey-eclectic-primer-t0-028-q1` | **Duplicate question and key.** | Both: “Where is the frog?” → “on a log.” | Retain one. |
| Medium | `mcguffey-first-reader-t1-033-r1-q2`<br>`mcguffey-first-reader-t1-033-q2` | **Same pronoun-resolution question twice.** | “Who does… ‘he’ mean?” / “Who is ‘he’?” → Fido. | Retain one and replace the other with a distinct reading demand. |
| Medium | `mcguffey-first-reader-t1-037-r1-q2` | **Near-duplicate of the grandmother feeling item above.** | Both ask how Grandma feels about Frank, using her care in sentence 3. | Keep this more appropriate caring answer and remove or replace `-q2`. |
| Medium | `adventures-of-johnny-chuck-t1-001-r1-q1`<br>`adventures-of-johnny-chuck-t1-001-q1` | **Duplicate stem and key.** | Both ask what the character thinks about the singers → “They might not be birds.” | Retain one. |
| Medium | `adventures-of-johnny-chuck-t1-001-q2` | **Near-duplicate of `-r1-q3`.** | Both infer surprise from “Why hadn’t he thought of that before?” | Keep one version with a stem that does not quote the evidence. |
| Medium | `adventures-of-johnny-chuck-t1-016-r1-q3` | **Near-duplicate of `-q2`, despite different skill tags.** | Both ask what happened first → “He stopped to rest.” | Retain one correctly tagged sequence item. |
| Medium | `aesop-for-children-t1-011-q3` | **Near-duplicate of `-r1-q3`.** | “They wanted them” and “Get them off the hearth” both recover the desire expressed by “How to get them.” | Retain one question about that proposition. |
| Medium | `aesop-for-children-t1-014-r1-q1`<br>`aesop-for-children-t1-014-q1` | **Duplicate stem and key apart from capitalization.** | “What did the farmer know?” → “the cranes and their ways.” | Retain one. |
| Medium | `aesop-for-children-t1-029-r1-q3`<br>`aesop-for-children-t1-029-q2` | **Same feeling inference twice.** | Both ask how the man felt → hot, using removal of his cap and mopping his brow. | Retain one. |
| Medium | `blacky-the-crow-t1-011-r1-q2`<br>`blacky-the-crow-t1-011-q2` | **Near-duplicate inference from the same action.** | Hooty, or Hooty and Mrs. Hooty, hiss fiercely → angry. | Retain one or test a materially different detail. |
| Medium | `blacky-the-crow-t1-014-q3` | **The explanation teaches an invalid narrator rule.** | “‘You see’ shows someone **outside the story** is talking…” A participating narrator can also address the reader this way. | Base narrator classification on the narrative’s participation evidence, not the phrase “You see.” |
| Medium | `burgess-animal-book-t1-015-r1-q2` | **Near-duplicate of `-q1`.** | Both infer Paddy is happy from the sparkle in his eyes. | Keep this version, whose stem does not reveal the cue, and remove the other. |
| Medium | `burgess-bird-book-t1-032-r1-q2`<br>`burgess-bird-book-t1-032-q2` | **Same pronoun and referent tested twice.** | “What is ‘it’…?” → “the throat,” using the same two sentences. | Retain one. |
| Medium | `fifty-famous-people-t1-005-r1-q2`<br>`fifty-famous-people-t1-005-q3` | **Same first-event question twice.** | Henry first “took his slate.” | Retain one. |
| Medium | `fifty-famous-people-t1-019-q3` | **The explanation confuses mention order with event order.** | Animal “was coming nearer” while footsteps and breathing were audible. Explanation says it came first because it is “at the start.” | Use an explicitly ordered source excerpt, or ask a detail question instead. |
| Medium | `fifty-famous-people-t1-026-r1-q2`<br>`fifty-famous-people-t1-026-q2` | **Same first-event question twice.** | Both key the knock before the servant opens the door. | Retain one. |
| Medium | `fifty-famous-people-t1-045-q3` | **Narrator and author are conflated.** | “‘There lived’ and ‘he was’ show **the author** is telling…” These establish third-person narration, not narrator–author identity. | Use “an outside narrator” and explain the distinction accurately. |
| Medium | `fifty-famous-people-t1-048-q2` | **The explanation presents an unsupported sequencing rule.** | “The first sentence tells what the birds did, **so that happened first**.” The passage lists three animals’ actions without explicit timing. | Select text that establishes chronological order; do not teach sentence position as proof. |
| Medium | `fifty-famous-people-t1-052-r1-q1`<br>`fifty-famous-people-t1-052-q1` | **Near-duplicate retrieval.** | Identical “What did he do?” stems; both recover wandering from sentence 1. | Retain one. |
| Medium | `fifty-famous-stories-retold-t1-003-r1-q2` | **Duplicate measurement of the sunset sequence in `-q2`.** | Same stem and key: “What happened first?” → “The sun went down.” | Retain this version and remove the original with the ambiguous sailing lure. |
| Medium | `fifty-famous-stories-retold-t1-007-r1-q2`<br>`fifty-famous-stories-retold-t1-007-q1` | **Duplicate feeling question and explanation.** | Both: “How did the girl feel?” → sad, from pale cheeks and tears. | Retain one. |
| Medium | `fifty-famous-stories-retold-t1-017-r1-q1`<br>`fifty-famous-stories-retold-t1-017-q2` | **Near-duplicate inference.** | Both infer “Brave” from running forward and calling to friends. | Retain one. |
| Medium | `fifty-famous-stories-retold-t1-036-r1-q1`<br>`fifty-famous-stories-retold-t1-036-q1` | **Near-duplicate retrieval plus a broken word.** | Both ask what dried up → mountain brooks. Passage spells it “**moun-tain**.” | Retain one item and repair the line-break hyphen. |
| Medium | `fifty-famous-stories-retold-t1-057-r1-q1`<br>`fifty-famous-stories-retold-t1-057-q1` | **Near-duplicate retrieval plus a broken word.** | Both ask what happened to the flowers → withered. Passage: “**with-ered**.” | Retain one item and join the word. |
| Medium | `mcguffey-third-reader-t1-038-r1-q2`<br>`mcguffey-third-reader-t1-038-q2` | **Near-duplicate feeling inference; source numbering leaks into the passage.** | Both infer James was scared from “skulked”; the next “sentence” is “**8.**” | Retain one and remove the source paragraph number. |
| Medium | `mother-west-winds-children-t1-005-r1-q2`<br>`mother-west-winds-children-t1-005-q1` | **The same opening event is tested twice under different tags.** | “What happened first?” / “What did Bowser do at the start?” → he started after/chased her. | Keep one item for the opening event and replace the other with a different demand. |
| Medium | `old-granny-fox-t1-006-r1-q3`<br>`old-granny-fox-t1-006-q3` | **Near-duplicate feeling question.** | Both ask how the fox felt and key “Confused” from the same sentence. | Retain one. |
| Low | `mcguffey-eclectic-primer-t0-112-q1` | **The keyed verb form does not fit the question.** | “What did the two girls do?” → “**gone** for a walk.” | Use “They **went** for a walk.” |
| Low | `mcguffey-first-reader-t0-120-q1` | **A direct question ends with a period.** | “Will you take dinner with us**.**” | Restore a question mark. |
| Low | `fifty-famous-stories-retold-t1-057-q2` | **A source line-break hyphen is presented as word spelling.** | “The flowers had **with-ered**.” | Normalize to “withered.” |
| Low | `mcguffey-third-reader-t1-016-r1-q3`<br>`mcguffey-third-reader-t1-016-q1` | **Heading and paragraph numbering are parsed as body sentences.** | “HARRY AND ANNIE.” followed by a standalone “**1.**” | Remove the source paragraph number and represent the heading separately. |
| Low | `mcguffey-third-reader-t1-034-r1-q1` | **An orphaned source paragraph number remains in the passage.** | Second “sentence”: “**4.**” | Strip the numbering during extraction. |
| Low | `mcguffey-third-reader-t1-038-q1` | **An orphaned source paragraph number remains in the passage.** | Second “sentence”: “**8.**” | Strip the numbering during extraction. |

Systematic patterns:

- **Revisions accumulate beside originals.** The 31 duplicate pairs repeatedly measure recognition of the same sentence or cue.
- **Extraction preserves sentence boundaries but loses meaning boundaries.** Missing introductions, dialogue questions, referents, and illustrations leave some answers as empty echoes: “do it,” “with them,” or “three.”
- **Skill tags overstate the demand.** Main idea becomes retelling, traits become feelings, and explicitly stated conditions become inference.
- **Explanations sometimes teach incorrect reasoning rules:** first-mentioned means first-happened; an accusation is fact; third-person narration identifies the author; every *it* names an earlier noun.
- **Distractor design and stem leakage bypass reading.** Overlapping categories punish valid answers, while quoted cues and mismatched choice types reveal others.
- **Text cleanup needs grammatical safeguards.** Source numbering and broken hyphenation survive, while the recorded `every one → everyone` edit actively damages correct English.

## Item audit: T2 (387 items)

Examined **387/387 items**, covering all **152 passages**. **157 distinct items have defects**: 5 incorrect or unsupported keys; 20 nonunique answer sets; 31 age-suitability problems; 32 broken-context or defective-stem cases; 15 skill mismatches; 15 violations of the four-choice requirement; 12 excessive-difficulty cases; 5 passage-free items; 26 redundant copies; 8 misleading explanations; 1 weak-distractor case; and 10 wording errors. Categories overlap. Duplicate counts identify the redundant copy, not both members of each pair. Rows group items sharing a defect.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `fifty-famous-stories-retold-t2-028-q3` | **Wrong actor in the key and explanation.** Rewards misreading a relative clause. | Key: boy is “tending the geese and wading.” Passage: “geese that were picking the short grass, and wading.” The geese wade. | Key only “Tending a flock of geese”; correct the explanation. |
| Critical | `burgess-bird-book-t2-015-q3` | **Key converts two possible causes into one established cause.** | Passage: “Either that fish had been too deep or had seen Plunger and darted away.” Key: “It got away in time.” Explanation falsely says the text establishes escape. | Include both possibilities in the answer, or ask which possible explanation the narrator gives. |
| Critical | `burgess-bird-book-t2-031-q2` | **False absolute caused by truncation; wrong pronoun too.** | Key: “She does not eat birds at all.” The excerpt establishes no such absolute. The omitted continuation says, “I catch a Sparrow now and then.” [Original text](https://www.gutenberg.org/cache/epub/3074/pg3074-images.html). | Restore the dietary explanation; distinguish “not his main food” from “never”; use “he.” |
| Critical | `fifty-famous-stories-retold-t2-001-q3` | **The key reverses Canute’s actual motive.** The cut turns a demonstration into apparent delusion. | Explanation: he “believes he has great power to control the sea.” The original says he intended to teach his flattering officers a lesson. [Original text](https://www.gutenberg.org/cache/epub/18442/pg18442-images.html). | Remine a passage retaining his stated purpose; key his rejection of the officers’ flattery. |
| Critical | `fifty-famous-people-t2-010-r1-q2` | **Unsupported emotional certainty; contradictory feedback on the same passage.** | Standing still supposedly proves “Calm and brave,” “not nervous or panicked.” The same passage’s `q1` keys “He is scared of it,” using standing still as evidence. | Remove the claim that stillness proves calm; use an action that distinguishes the offered feelings. |
| Critical | `mcguffey-eclectic-primer-t2-001-r1-q2` | **Both evening and night fit.** | “The sun has set” supports keyed “evening” and lure “night”; nothing specifies how recently it set. | Replace the night lure, or select text that specifies the time more narrowly. |
| Critical | `mcguffey-first-reader-t2-002-q2` | **Trigger and motive are competing valid answers.** | Asked why Ponto runs for the ball: key “They toss it up”; lure “He wants to play with them.” The scene describes playing ball. | Ask what event makes Ponto start running, or replace the compatible motive lure. |
| Critical | `story-of-miss-moppet-t2-001-r1-q2` | **Concern is also defensible; bravery is not uniquely established.** | Moppet “looks worse and worse” and holds her “poor head”; the mouse approaches. Lure: “worried about Miss Moppet.” No initial fear is established. | Include the original context establishing the mouse’s attitude, or ask an observable-action question. |
| Critical | `aesop-for-children-t2-002-r1-q2` | **Two actions happened after catching the bird.** | Key: “clipped its wings.” Lure: “gave it to his children.” Both occur after he catches it. | Ask what he did **immediately** after catching it. |
| Critical | `aesop-for-children-t2-017-q2` | **Both explanations describe why the animal cannot fit.** | Key: “It was too full.” Lure: “The opening was too small.” Its head fits but its enlarged body does not. | Ask what changed about the animal after eating; replace the opening-size lure. |
| Critical | `burgess-bird-book-t2-005-q1` | **Nest and home are both correct.** | Key: “A nest”; lure: “A home.” The passage says they “might want to move” there. | Replace “A home” with an incompatible object. |
| Critical | `burgess-bird-book-t2-021-r1-q2` | **Two choices identify the same referent.** | Key: “Mummer the Yellow-throat”; lure: “The friend in the bushes.” Sentences 2–4 explicitly identify that friend as Mummer. | Replace the synonymous referent lure. |
| Critical | `burgess-bird-book-t2-025-q3` | **Two of Mocker’s statements are opinions.** | Key expresses preference for a beautiful voice; lure describes other birds as “very beautifully dressed.” Both are subjective judgments. | Replace the aesthetic-judgment lure with an objectively checkable statement. |
| Critical | `fifty-famous-people-t2-005-r1-q1` | **Two choices answer the unrestricted question.** | Asked what Henry did with his composition: he both “read it to the school” and “rubbed it off the slate.” | Specify “after it was read,” then remove the duplicate `q3` below. |
| Critical | `fifty-famous-people-t2-005-r1-q3` | **A factual report is incorrectly rejected because the reported claim was false.** | Lure: “People said he wrote the verses.” Sentence 2 explicitly reports that people said this. | Distinguish the truth of “people said X” from the truth of X; replace this lure. |
| Critical | `fifty-famous-people-t2-019-r1-q2` | **The broad stem admits a second true answer.** | “What can we learn about Benjamin?” Both loving his sister and “He sat still and listened to the clock” are explicitly stated. | Ask specifically what Benjamin feels about caring for his sister. |
| Critical | `fifty-famous-people-t2-028-r1-q2` | **The rejected inference is supported too.** | Key: “He was stuck.” Lure: “He wanted to find a way out.” He searches but “could not find any way of escape.” The protagonist is also unidentified. | Ask a narrower question and replace the supported lure; restore the protagonist’s introduction. |
| Critical | `fifty-famous-people-t2-031-q2` | **No reaction establishes the keyed feeling over the fear lure.** | Key: “sad and rejected”; lure: “scared of the army coming.” The priests are refused mercy and the army prepares to destroy the city. | Use an excerpt showing their reaction, or ask about the commander’s actions. |
| Critical | `fifty-famous-people-t2-038-r1-q2` | **Secret and surprise are compatible motives; wrong skill too.** | Quietly placing a gift supports both “keep the gift secret” and “surprise the boy.” Target is `infer.feelings-from-actions`, but the stem asks why he acts. | Replace the overlapping lure and target motive inference rather than emotion inference. |
| Critical | `fifty-famous-people-t2-040-r1-q1` | **Both activities occur under the tree.** | Key: thinking about misfortunes; lure: watching an ant climb. Sentences 5 and 8–10 show both. | Add “before he noticed the ant.” |
| Critical | `fifty-famous-people-t2-044-q1` | **The object and its material are both in the claws.** | Key: “A moneybag”; lure: “Purple silk.” The next sentence identifies the bag’s silk as what the eagle mistook for food. | Replace the material lure with a different object. |
| Critical | `fifty-famous-stories-retold-t2-002-q1` | **Several choices describe what happened when the ship struck.** | Besides water entering, the text gives a crash, frightened passengers, and the prince entering a boat—all represented in choices. | Ask specifically what happened **to the ship**, with mutually exclusive outcomes. |
| Critical | `fifty-famous-stories-retold-t2-014-q2` | **The lure paraphrases the correct cause.** | Key: “The heat drove people indoors”; lure: “People wanted to stay cool.” | Replace the compatible explanation. |
| Critical | `fifty-famous-stories-retold-t2-015-q2` | **A second character description is directly supported.** | Lure: “Someone who wants to win the war.” He urges continued war so “Carthage shall be yours.” Key also overstates one promise as “all his promises.” | Ask what returning to prison demonstrates; use “keeps this promise” and incompatible lures. |
| Critical | `fifty-famous-stories-retold-t2-032-r1-q1` | **Both the rule and its exception answer the stem.** | “No stone must be moved”; immediately afterward, “Only the highest officers” can authorize it. Both appear as choices. | Ask specifically what the jailer may do without authorization. |
| Critical | `aesop-for-children-t2-001-r1-q3`<br>`aesop-for-children-t2-001-q3` | **T2 age suitability: a child-coded animal is crushed.** | An ox “crushed a young Frog into the mud”; siblings describe what happened to “little brother.” | Replace this T2 excerpt with a suitable public-domain passage. |
| Critical | `aesop-for-children-t2-005-q3` | **T2 age suitability: explicit lethal threat against a frightened small animal.** | The lion pins the mouse “to kill her”; a choice says he “will kill her anyway.” | Replace the excerpt and question for T2. |
| Critical | `fifty-famous-people-t2-009-q1`<br>`fifty-famous-people-t2-009-q2`<br>`fifty-famous-people-t2-009-q3` | **Child isolation and deprivation of spoken interaction are presented as loving care.** | “No word did he speak in their hearing”; they “saw no human being but the shepherd,” yet he is keyed as kind. | Exclude this experiment narrative from the young-reader bank; choose a different care/cooperation passage. |
| Critical | `fifty-famous-people-t2-010-r1-q2`<br>`fifty-famous-people-t2-010-r1-q3`<br>`fifty-famous-people-t2-010-q1`<br>`fifty-famous-people-t2-010-q2`<br>`fifty-famous-people-t2-010-q3`<br>`fifty-famous-people-t2-011-r1-q3` | **T2 age suitability: a child plans and attempts dangerous animal violence, framed as bravery.** | “I will choke it with my strong arms”; then he leaps at the supposed wolf’s neck to make his mother proud. `010-q3` also repeats `010-r1-q3`. | Withdraw both excerpts from T2; replace them with a safe public-domain bravery example. |
| Critical | `fifty-famous-people-t2-026-r1-q2`<br>`fifty-famous-people-t2-026-r1-q3`<br>`fifty-famous-people-t2-026-q3` | **T2 age suitability: explicit mass killing.** `r1-q3` also credits inference for literal retrieval. | “He plundered cities, he burned towns, he destroyed thousands of lives.” The inference answer repeats “knew nothing about war” and “at peace.” | Replace the T2 passage; tag the replacement by its actual reading demand. |
| Critical | `fifty-famous-people-t2-030-q2` | **T2 age suitability: threatened extermination of a city’s inhabitants.** | “I will burn Rome and destroy all its people.” | Replace this excerpt in T2. |
| Critical | `fifty-famous-stories-retold-t2-004-r1-q2`<br>`fifty-famous-stories-retold-t2-004-r1-q3`<br>`fifty-famous-stories-retold-t2-004-q1`<br>`fifty-famous-stories-retold-t2-004-q2` | **T2 age suitability: wrong answers are punished by beheading.** | “If you fail to answer my three questions, you shall lose your head.” | Replace this passage, especially in an app that itself asks children questions. |
| Critical | `fifty-famous-stories-retold-t2-008-q1`<br>`fifty-famous-stories-retold-t2-008-q2`<br>`fifty-famous-stories-retold-t2-008-q3` | **T2 age suitability: explicit attempted shooting and injury.** | “Pulled a pistol”; “shot at the man”; “bullet grazed the Dane’s shoulder”; “trying to kill me.” | Replace this T2 excerpt with a nonviolent gratitude story. |
| Critical | `fifty-famous-stories-retold-t2-011-r1-q2`<br>`fifty-famous-stories-retold-t2-011-r1-q3`<br>`fifty-famous-stories-retold-t2-011-q2` | **T2 age suitability: threatened execution of a child before his father.** `q2` also duplicates `r1-q2`. | “Will you make me kill my boy?”; “my soldiers shall kill the boy before your eyes.” | Withdraw the passage from T2 and replace its items. |
| Critical | `fifty-famous-stories-retold-t2-012-r1-q1`<br>`fifty-famous-stories-retold-t2-012-r1-q2`<br>`fifty-famous-stories-retold-t2-012-q1`<br>`fifty-famous-stories-retold-t2-012-q2` | **T2 age suitability: an unarmed charge into spears is rewarded as bravery.** `q1` duplicates `r1-q2`. | “Nothing in his hands”; runs where “the spears were thickest.” Both emotion items key “brave.” | Replace with a suitable public-domain example of courage. |
| Critical | `fifty-famous-stories-retold-t2-020-q3` | **T2 age suitability: explicit cruelty toward a pet.** | “I would wring your neck!” followed by striking the hawk with a sword. | Replace the T2 passage. |
| High | `adventures-of-reddy-fox-t2-003-q1`<br>`aesop-for-children-t2-009-q3`<br>`aesop-for-children-t2-014-q3`<br>`blacky-the-crow-t2-002-r1-q3`<br>`blacky-the-crow-t2-003-r1-q2`<br>`blacky-the-crow-t2-003-q1`<br>`burgess-bird-book-t2-012-q2`<br>`burgess-bird-book-t2-019-q3`<br>`fifty-famous-people-t2-001-r1-q2`<br>`fifty-famous-people-t2-017-q2`<br>`fifty-famous-stories-retold-t2-003-q3`<br>`fifty-famous-stories-retold-t2-005-r1-q3`<br>`fifty-famous-stories-retold-t2-019-q3`<br>`mcguffey-first-reader-t2-e002-q2`<br>`burgess-bird-book-t2-e001-q2` | **All 15 have two choices, violating the explicit four-choice requirement.** | Each has one lure. The loader also explicitly selects only “The story said it” and “We figured it out” in [items.ts](../src/engine/items.ts:449). | Rewrite as four statement-based choices that test stated versus inferred information; remove the loader’s binary exception. |
| High | `mcguffey-second-reader-t2-001-r1-q1`<br>`mcguffey-second-reader-t2-001-q1`<br>`mcguffey-second-reader-t2-001-q2`<br>`mcguffey-second-reader-t2-001-q3` | **Missing dialogue and damaged punctuation break the scene.** `q3` also repeats `q1`’s helpfulness inference. | The passage jumps from section “I.” to “3.” and “Oh yes! but how can you do that’!” without the intervening proposal. | Restore the omitted original dialogue, remove source numbering, repair punctuation, and retain only one helpfulness item. |
| High | `aesop-for-children-t2-012-q1`<br>`aesop-for-children-t2-012-q2`<br>`aesop-for-children-t2-012-q3` | **The disputants and dispute are absent.** | Starts “heard the dispute,” then refers to “the unsuspecting pair.” Neither animal is introduced in the displayed passage. | Include the original introduction identifying the pair and their dispute. |
| High | `burgess-bird-book-t2-002-r1-q1`<br>`burgess-bird-book-t2-002-q1`<br>`burgess-bird-book-t2-002-q2`<br>`burgess-bird-book-t2-002-q3` | **The birds being discussed have no antecedent.** `q1` also repeats `r1-q1`’s brown-cap detail. | “He and his wife,” “they,” and “them” remain unidentified throughout. | Restore the bird introduction and remove the repeated cap question. |
| High | `burgess-bird-book-t2-003-q3` | **The stem assigns a statement to the wrong character.** | Stem names Welcome; the quoted thought concerns “she,” the unnamed “busybody.” Welcome is separately mentioned afterward. The original identifies the busybody as Jenny Wren. [Original text](https://www.gutenberg.org/cache/epub/3074/pg3074-images.html). | Restore Jenny’s antecedent and correct the stem’s subject. |
| High | `burgess-bird-book-t2-009-r1-q2`<br>`burgess-bird-book-t2-009-r1-q3`<br>`burgess-bird-book-t2-009-q1` | **The excerpt omits what happened and who caused it.** | “What’s happened?” is never answered; “it,” “such a contemptible creature,” and the “disgrace” are unexplained. | Include the original event or explanation that Jenny is reacting to. |
| High | `burgess-bird-book-t2-012-q1`<br>`burgess-bird-book-t2-012-q2` | **Unresolved dialogue and pronouns.** | “Didn’t quite believe this”; “If that’s the case”; an unnamed “he” nests in a chimney. | Restore the introduction of the chimney-nesting bird and the claim being disputed. |
| High | `burgess-bird-book-t2-019-q3` | **The central actor and action are missing.** | “She did just that”; “that trick”; neither “she” nor the trick is identified. | Include the original preceding exchange identifying the bird and egg-laying behavior. |
| High | `fifty-famous-people-t2-012-q1`<br>`fifty-famous-people-t2-012-q3` | **The resolution needed to understand the lesson is missing.** | The mother asks where Gilbert has been, then abruptly says “Never mind” and that the wolf was not there. His answer and the mistaken identity are omitted. | Use a self-contained excerpt retaining the event and reply, or replace the passage. |
| High | `fifty-famous-people-t2-028-r1-q1`<br>`fifty-famous-people-t2-028-r1-q2`<br>`fifty-famous-people-t2-028-q2` | **The excerpt never introduces the person or fall.** | Opens “I think that he must have fallen”; neither “I” nor “he” is grounded, while `q2` calls him “the man.” | Select a contiguous excerpt introducing the protagonist and predicament. |
| High | `fifty-famous-stories-retold-t2-003-q1`<br>`fifty-famous-stories-retold-t2-003-q2`<br>`fifty-famous-stories-retold-t2-003-q3` | **An entire reply is missing from the dialogue.** | Shepherd asks what news the abbot brings, then immediately says “Cheer up” and offers help with unexplained “trouble.” | Restore the abbot’s answer or choose another self-contained excerpt. |
| High | `mcguffey-third-reader-t2-001-q2`<br>`mcguffey-third-reader-t2-001-q3` | **Page debris and a mid-sentence opening survived mining.** | “THIRD READER. 67 the past day, think that it is a day lost”; isolated “12.” and “13.” | Remove headers/page numbers and begin at a complete original sentence. |
| High | `mcguffey-third-reader-t2-003-q3` | **“Sentence 5” depends on counting a heading and a list number as sentences.** | Internal `s1` is the title, `s2` is “1.”, so the cited `s5` is only the third prose sentence. The UI does not display sentence numbers. | Quote “always kept it in his pocket” in the stem; exclude headings and numbering from sentence indexing. |
| High | `fifty-famous-stories-retold-t2-e002-q1` | **An omitted question leaves a dangling reply.** | Ralph wishes the fog would clear, then says “I cannot tell” without anyone asking him anything. | Restore the intervening original dialogue. |
| High | `aesop-for-children-t2-016-r1-q1`<br>`aesop-for-children-t2-016-r1-q3`<br>`aesop-for-children-t2-016-q1`<br>`aesop-for-children-t2-016-q3` | **Vocabulary and syntax exceed the intended grade-2 bridge.** `q1` also repeats `r1-q1`. | Stored FK **4.88**; a 21-word sentence with an embedded clause; “heed,” “estate,” “generations,” “on any account part with.” | Reband after review or replace with easier authentic text; remove the duplicate treasure question. |
| High | `aesop-for-children-t2-022-q1`<br>`aesop-for-children-t2-022-q2`<br>`aesop-for-children-t2-022-q3` | **The story’s reasoning requires unexplained adult vocabulary.** | “Blotchy skin,” “rheumatic gait,” “learned doctor,” “profession”; stored FK **4.28**. | Replace at T2, or place the original passage at a band where its vocabulary is supported. |
| High | `burgess-bird-book-t2-001-q1`<br>`burgess-bird-book-t2-001-q3` | **Dense clauses and vocabulary create an oversized T2 step.** | Stored FK **4.86**; two 22-word sentences, including “as quarrelsome and as fond of fighting as is Bully himself.” | Reband or replace with simpler original text. |
| High | `fifty-famous-people-t2-024-q1`<br>`fifty-famous-people-t2-024-q2`<br>`fifty-famous-people-t2-024-q3` | **Archaic vocabulary plus long sentences exceed the bridge band.** | Opening sentences are **19, 19, and 21 words**; “cupbearer,” “dignity,” “grace,” “daintily”; stored FK **4.8**. | Reband or select a more accessible public-domain excerpt. |
| High | `adventures-of-reddy-fox-t2-001-q3`<br>`aesop-for-children-t2-003-r1-q2`<br>`blacky-the-crow-t2-001-r1-q1`<br>`burgess-bird-book-t2-004-r1-q2`<br>`burgess-bird-book-t2-009-q1`<br>`burgess-bird-book-t2-024-q2`<br>`mcguffey-third-reader-t2-002-r1-q2` | **Explicitly named feelings are credited as inference from actions.** | Respectively: “badly frightened”; “gazed longingly”; “disappointment and surprise”; “got tired of watching”; “so excited”; “looked eagerly”; “delighted him.” | Retag as stated-detail/word-meaning items, or choose excerpts where the feeling is not named. The graph explicitly requires that distinction. |
| High | `aesop-for-children-t2-010-r1-q3` | **Fact/opinion tag actually tests narration versus mistaken character claims.** | “Which sentence tells what really happened?” The rejected ship/chest statements are checkable factual claims, not opinions. | Rewrite with genuine subjective opinions, or target the distinction between a claim and established events. |
| High | `aesop-for-children-t2-011-r1-q2` | **Occupation retrieval is tagged as character traits/motives.** | “What does the Wolf say he is?” → “a butcher by trade,” quoted directly. | Retag `details.key-details@T2`, or ask what his behavior reveals about him. |
| High | `blacky-the-crow-t2-003-r1-q1` | **A stated feeling is tagged as a trait/motive.** | “How does Mrs. Quack feel?” → proud; text: “nodded proudly.” | Retag as stated detail or rewrite to assess an actual trait or motive. |
| High | `burgess-bird-book-t2-020-q3` | **Context-clue tag tests only retrieval of adjectives.** | “What do we learn about fern-cotton?” → “soft and nice”; text says “nice soft fern-cotton.” | Retag as stated detail, or ask learners to infer an unfamiliar word’s meaning from surrounding clues. |
| High | `fifty-famous-people-t2-023-r1-q3` | **Prediction tag asks about an event that has already happened.** | “What probably surprised Cyrus?” → no guests came; the passage has already stated “But no guests came.” | Retag as inference about a reaction, or ask a supported next-event question. |
| High | `fifty-famous-people-t2-050-q2` | **No emotion is established, and the key describes manner rather than feeling.** | Talking “in low tones … for a little while” supposedly establishes “Careful and thoughtful.” | Ask about their manner of discussion, or supply an action that supports a particular emotion. |
| High | `mcguffey-eclectic-primer-t2-004-q2` | **Choice categories reveal the answer without the passage.** | Asked how Watch feels **about John**; only “He cares about him” answers that relationship. Swimming, playing games, and going home do not. | Give four plausible feelings toward John, distinguishable through the rescue. |
| High | `fifty-famous-people-t2-035-q1` | **Only one choice answers “How long ago?”** | Correct: “More than a hundred years ago.” Others give May, midday, or sunrise—not elapsed time. | Use four plausible elapsed durations. |
| High | `burgess-bird-book-t2-002-q2`<br>`burgess-bird-book-t2-028-q3` | **Passage-free under the requested criterion.** | “They show good taste” and “a very pretty song” identify opinions from the supplied wording alone. | Require identifying a particular speaker’s opinion among several speakers’ statements. |
| High | `fifty-famous-stories-retold-t2-027-q3` | **A standalone synonym question is credited as context-clue reading.** | “What does ‘pleasant’ mean?” → “Nice and enjoyable.” No passage-specific sense needs resolving. | Retag as `words.same-meaning`, or choose a context-dependent meaning question. |
| Medium | `aesop-for-children-t2-009-q3` | **Explanation overclaims knowledge of an earlier intention.** | Striking the fox supposedly proves the lion “did not plan to keep his promise.” Breaking a promise does not establish that it was never intended. | Change the inferred claim to what the actions establish; retain the agreement’s original context. |
| Medium | `blacky-the-crow-t2-001-r1-q1` | **Explanation invents missing eggs.** | It explains disappointment as being “about the missing eggs.” The excerpt never says the eggs are missing. | Remove the invented cause; explain only the feeling actually stated. |
| Medium | `blacky-the-crow-t2-003-q2` | **Explanation uses universality as the fact/opinion test.** | It contrasts opinion with something “always true about all ducks.” Facts need not apply to every member of a group. | Explain that “a credit to their parents” is a subjective evaluation. |
| Medium | `blacky-the-crow-t2-005-r1-q3` | **A character’s conjecture becomes an established fact in feedback.** | “We learn another hunter was there” rests solely on the disappointed hunter’s assertion that somebody else is hunting. | Say what the hunter believes, or include independent evidence establishing the cause. |
| Medium | `fifty-famous-people-t2-001-r1-q2` | **Explanation falsely says the word is absent.** | “Never uses the word ‘brave’”; sentence 11 says “A brave general.” | Explain that bravery is stated about the general but inferred about the marching soldiers. |
| Medium | `fifty-famous-stories-retold-t2-021-q3` | **Explanation upgrades an inference into something the woman said.** | “The woman said her husband was sick because he couldn’t eat.” The passage says “sick and could not eat,” without that causal explanation. | Preserve the uncertainty; do not attribute an unstated reason to her. |
| Medium | `fifty-famous-stories-retold-t2-024-q3` | **Explanation changes a comparison into deprivation.** | Source: never had “so good a meal.” Explanation: “Never having had a good meal.” | Preserve “so”; do not infer previous hunger from a best-ever meal alone. |
| Medium | `mcguffey-first-reader-t2-e002-q2` | **Explanation names the addressee as the speaker.** | “Ellen says, ‘He is always so polite.’” The speaker addresses Ellen in both “Ellen, do look” and “good dog, Ellen?” | Attribute the statement to the unnamed speaker. |
| Medium | `story-of-miss-moppet-t2-001-q3` | **Near-duplicate of the same passage’s `r1-q2`.** | Both ask what the mouse’s approaching shows and key “becoming braver.” | Remove this copy; repair the original’s ambiguity. |
| Medium | `adventures-of-peter-cottontail-t2-001-q1` | **Near-duplicate of `r1-q1`.** | Both ask where Peter sleeps; both key huckleberry bushes using `s7`. | Retain one location item. |
| Medium | `adventures-of-peter-cottontail-t2-002-q3` | **Near-duplicate of `r1-q2`.** | Both infer Peter’s happiness from his twinkling eyes. | Retain one feeling item. |
| Medium | `aesop-for-children-t2-007-q1` | **Near-duplicate of `r1-q1`.** | Same message question and answer: travelers should share. | Retain one message item. |
| Medium | `aesop-for-children-t2-010-q1` | **Exact stem/key duplicate of `r1-q1`.** | “What did the travelers find on the beach?” → “A water-soaked log.” | Remove this copy. |
| Medium | `aesop-for-children-t2-023-q3` | **Duplicate of `r1-q3`.** | Same problem question; porcupine quills prick the snakes. | Retain one problem item. |
| Medium | `blacky-the-crow-t2-005-q1` | **Near-duplicate of `r1-q1`.** | Both retrieve the ducks the hunter hopes will come next time from `s7`. | Keep the more complete original question. |
| Medium | `burgess-animal-book-t2-002-q3` | **Near-duplicate of `r1-q1`.** | Both infer that Buster cares from backing away from frightened animals. | Retain one care inference. |
| Medium | `burgess-bird-book-t2-011-q1` | **Same stem and answer content as `r1-q1`.** | “What is Jimmy looking for?” → grasshoppers, grubs, eggs. | Remove this copy. |
| Medium | `burgess-bird-book-t2-015-q1` | **Near-duplicate of `r1-q1`.** | “What did Plunger catch?” / “Did Plunger catch a fish?” Both retrieve nothing in his claws. | Retain one catch-result item. |
| Medium | `burgess-bird-book-t2-018-q1` | **Exact stem/key duplicate of `r1-q1`.** | “What color was Boomer’s coat?” → “Brown and gray.” | Remove this copy. |
| Medium | `fifty-famous-people-t2-005-q3` | **Repeated answer/evidence from `r1-q1`.** | Both key rubbing the composition off the slate, using `s5`. | Retain this narrower version and replace the ambiguous original. |
| Medium | `fifty-famous-people-t2-007-q2` | **Near-duplicate of `r1-q2`.** | Both key “sad and sorry” from throwing the whistle and crying. | Retain one feeling item. |
| Medium | `fifty-famous-people-t2-014-q3` | **“Prediction” repeats the literal plan already tested by `q1`.** | Both answer that the king will ride the horse to battle, using his stated wish. | Replace with a distinct demand or remove the redundant item. |
| Medium | `fifty-famous-people-t2-032-q2` | **Near-duplicate of `r1-q3`.** | Both infer that the family cares from pleading, clinging, and loving words. | Retain one feeling inference. |
| Medium | `fifty-famous-stories-retold-t2-002-q2` | **Near-duplicate of `r1-q3`.** | Both ask why the passengers are afraid and key the sinking ship. | Retain one causal question. |
| Medium | `fifty-famous-stories-retold-t2-005-q2` | **Near-duplicate of `r1-q2`.** | Both ask about sighing and groaning; both key sadness. | Retain one feeling item. |
| Medium | `fifty-famous-stories-retold-t2-014-q3` | **Near-duplicate of `r1-q2`.** | Wanting to eat the leaves and predicting he will eat them use the same hunger-and-leaves inference. | Keep one; replace the other with a genuinely distinct reading demand. |
| Medium | `fifty-famous-stories-retold-t2-027-q1` | **Near-duplicate of `r1-q2`, with inconsistent stated/inferred classification.** | Both ask why the king stops and key the hot sun from `s2`. | Retain one question and classify its demand consistently. |
| Medium | `old-granny-fox-t2-006-q1` | **Near-identical to `r1-q1`.** | Same question about Reddy’s response to Granny’s plan; excitement inferred from grinning and laughing. | Remove this copy. |
| Medium | `burgess-bird-book-t2-024-q1` | **Two distractors label themselves as answering a different question.** | Asked for breast color; lures explicitly say “color of her back” and “color of her throat.” | Remove the body-part explanations from the choices. |
| Low | `burgess-bird-book-t2-017-r1-q3` | **Killy’s pronoun changes incorrectly.** | Answer and explanation say “she”; passage says “he” and “Mrs. Killy and I.” | Use “he” consistently. |
| Low | `burgess-bird-book-t2-029-r1-q1`<br>`burgess-bird-book-t2-029-r1-q3`<br>`burgess-bird-book-t2-029-q3` | **A word-division error is retained in the passage.** | “Sitting on anyone of those branches.” | Change to “any one” and record the light edit. |
| Low | `burgess-bird-book-t2-031-r1-q1`<br>`burgess-bird-book-t2-031-q2` | **Spooky is incorrectly called “she.”** | The preceding T2 excerpt identifies him with “said he” and “Mrs. Spooky and I.” | Use “he” in stems, keys, and explanations. |
| Low | `mcguffey-first-reader-t2-e001-q1`<br>`mcguffey-first-reader-t2-e001-q3` | **Incorrect subject–verb punctuation is presented as reading material.** | “The dog with a black spot on his back, is with Tom.” | Remove the comma before “is”; record the light edit. |
| Low | `mcguffey-first-reader-t2-e002-q1`<br>`mcguffey-first-reader-t2-e002-q2` | **One question is incorrectly split into two sentences.** | “Will you take dinner with us. Fido?” | Restore “Will you take dinner with us, Fido?” and regenerate sentence/evidence indexing. |

Systematic patterns:

- **Excerpt boundaries change meaning.** Missing introductions, replies, qualifications, and conclusions produce unsupported inferences and even reverse an author’s intended characterization.
- **Distractors overlap semantically.** Synonyms, compatible motives, material/object descriptions, and multiple true events survive as supposedly wrong answers.
- **Skill labels overstate the demand.** Named feelings and literal facts receive inference credit; a retrospective reaction receives prediction credit.
- **Generation retries preserve redundant items.** Older `r1` questions and newer questions often test the same answer using the same evidence.
- **Short text is not necessarily accessible text.** Archaic vocabulary and embedded clauses remain substantial obstacles despite modest word counts.
- **Age suitability and format checks are insufficient.** Explicit child-execution threats, animal cruelty, and lethal combat coexist with 15 intentionally rendered two-choice items.

## Item audit: T3 (276 items)

Examined **276/276 items**, covering **all 108 associated passages**. **134 distinct items** have substantiated defects: **26** expose young readers to unsuitable content; **16** have wrong, unsupported, or competing keys; **45** have broken passages or presentation; **18** have skill mismatches; **16** violate the four-choice requirement; **20** are redundant copies; **5** have additional explanation or feedback defects; **15** contain passage wording errors; **4** present excessive entry-band vocabulary or notation demands; and **2** assert unsupported inference premises. Counts overlap. Passage defects count every affected item; duplicate counts count one removable copy per pair.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `pinocchio-t3-003-q3` | Suicidal wishes and threatened hanging in the youngest-reader pool. | “They’ll hang me again”; “I want to die! Yes, I want to die!” | Replace this excerpt with an age-appropriate public-domain passage. |
| Critical | `fifty-famous-stories-retold-t3-026-q1`<br>`fifty-famous-stories-retold-t3-026-q2`<br>`fifty-famous-stories-retold-t3-026-q3` | Child beating, a death threat, and unexplained ownership of a child. | “Beating little Mignon with a stick”; “one of us shall never leave”; “she now belonged to him.” The transition explaining that last statement is absent. | Remove from T3. Use a nonviolent helping episode; preserve necessary narrative transitions. |
| Critical | `fifty-famous-stories-retold-t3-024-r1-q1`<br>`fifty-famous-stories-retold-t3-024-r1-q2` | Threatened scalding of a hungry child. | “You little beggar”; “I’ll throw a panful of hot dish-water over you.” | Replace the excerpt for ages 6–9. |
| Critical | `peter-pan-t3-001-r1-q3`<br>`peter-pan-t3-001-q2` | Imminent child drowning and an assault on an unconscious child. | “They would soon be drowned”; a mermaid pulls fainted Wendy into the water. | Select a different, self-contained adventure episode for T3. |
| Critical | `pinocchio-t3-001-r1-q3`<br>`pinocchio-t3-001-q1` | Graphic bodily injury appears before an otherwise ordinary hunger scene. | Opening sentence: “his feet all burned off.” | Exclude the chapter synopsis and select a complete, non-graphic excerpt. |
| Critical | `fifty-famous-people-t3-013-r1-q2`<br>`fifty-famous-people-t3-013-r1-q3`<br>`fifty-famous-people-t3-013-q1` | Attempted execution, including graphic consequences, at T3. | Soldiers throw a prisoner into a chasm; “escaped being dashed to pieces.” | Replace with an age-appropriate historical episode. |
| Critical | `fifty-famous-stories-retold-t3-002-q1`<br>`fifty-famous-stories-retold-t3-002-q2`<br>`fifty-famous-stories-retold-t3-002-q3` | Fatal mass drowning; omitted dialogue also damages the causal question. | “One shriek of terror”; everyone except one survivor goes “to the bottom together.” “The men did not dare to disobey” follows a cry, with the command missing. | Replace for T3. If used elsewhere, restore the command before asking why the boat returned. |
| Critical | `adventures-of-johnny-chuck-t3-003-r1-q3`<br>`adventures-of-johnny-chuck-t3-003-q1`<br>`adventures-of-johnny-chuck-t3-003-q2`<br>`adventures-of-johnny-chuck-t3-003-q3` | Graphic animal fighting; `q3` also miscredits chronology as key-detail mastery. | Teeth close on the dog’s ear while claws “scratched and tore.” `q3` asks what happened “after Johnny let go,” but targets `details.key-details`. | Replace the violent episode. Retag any retained chronology question to `characters.sequence@T3`. |
| Critical | `fifty-famous-stories-retold-t3-013-q1`<br>`fifty-famous-stories-retold-t3-013-q2` | Unresolved animal cruelty and deliberate starvation. | “If he starves to death, so much the better”; boys throw stones at the sick, lame horse. | Choose an age-appropriate excerpt that does not leave young readers inside an unresolved cruelty scene. |
| Critical | `andersens-fairy-tales-t3-001-r1-q1`<br>`andersens-fairy-tales-t3-001-r1-q3`<br>`andersens-fairy-tales-t3-001-q1`<br>`andersens-fairy-tales-t3-001-q2` | Coerced kissing is presented without critical framing. Additional defects: invisible sentence numbering and redundant questioning. | Ladies object; the Princess says they “owe everything” to her and they are “obliged.” `r1-q3` references “sentence 10,” but the UI shows no sentence numbers. `q1` repeats the ten-kiss detail already tested by `r1-q1`. | Replace this excerpt for T3. Quote the sentence in reference questions; remove the redundant question. |
| Critical | `wind-in-the-willows-t3-004-r1-q3`<br>`wind-in-the-willows-t3-004-q1`<br>`wind-in-the-willows-t3-004-q2` | Keys turn Toad’s deceptive performance into genuine illness and sincere motivation. | Keys assert “very ill,” “sick or ill,” and wanting not to burden friends. The excerpt contains only his claims. The omitted source context shows him deceiving Rat and escaping. [Original chapter VI](https://www.gutenberg.org/files/289/289-h/289-h.htm). `r1-q3` also labels its wrong “said” choice `thinks-inferred`, producing contradictory feedback. | Restore the framing and escape evidence. Ask what Toad **claims**, or assess deception from sufficient evidence. Correct the lure label. |
| Critical | `five-children-and-it-t3-002-q3` | Wrong motive: a rescue call is keyed as a prank. | Key: “To trick and scare the Vicar.” The source establishes that the children are locked on the church tower and yell to get someone to release them. [Original chapter 5](https://www.gutenberg.org/cache/epub/778/pg778-images.html). | Restore the locked-tower context and key seeking rescue. Correct the stem’s misleading location. |
| Critical | `burgess-bird-book-t3-010-q2` | Wrong key rejects the supported self-protection answer. | Key: observe the hawk “without frightening it.” Before freezing, Peter says, “this is no place for me” and “The sooner I get away… the better.” The lure says he is protecting himself from attack. | Key self-protection and explain why remaining still could avoid detection. |
| Critical | `burgess-bird-book-t3-012-q1` | Key answers disposal of an existing egg, not prevention of further laying. | Stem asks how Sunshine stopped more eggs. Key: second bottom and higher sides. Those bury the existing egg; only afterward does the text say, “Then we took good care” she could not lay another. | Ask how they dealt with the existing egg, or include the missing prevention method. |
| Critical | `fifty-famous-people-t3-010-q3` | Unsupported key invents why nobody attended the feast. | Text: “But no guests came.” Key: “He did not ask anyone to come.” Explanation invents a connection to “his simple life.” | Include evidence about invitations or replace the question. Nonattendance alone does not establish its cause. |
| Critical | `fifty-famous-people-t3-022-q3` | Neither available classification validates the claim that the merchant made a bad deal. | The valuable tripod’s ownership remains disputed; the passage ends by proposing arbitration. Explanation nevertheless treats the merchant’s loss as established. | Include the outcome or classify a statement actually supported by the excerpt. |
| Critical | `heidi-t3-002-q3` | Key explains unusual clothing instead of the unusual invitation asked about. | Stem: why the grandfather’s “invitation” is unusual. Key: “He doesn’t usually dress up this way.” Heidi receives the unusual summons before seeing his clothes. | Ask what her reaction reveals about his appearance, or supply context explaining the unusual church invitation. |
| Critical | `andersens-fairy-tales-t3-004-r1-q1` | Two correct answers to what the garter does **not** want. | Key: collar coming near. Lure: collar talking to it often. The garter explicitly says both “not to speak to me” and “Don’t come so near me.” | Replace the overlapping lure or specify which refusal is being tested. |
| Critical | `burgess-bird-book-t3-016-r1-q1` | Multiple choices describe sounds Peter actually hears. | Stem broadly asks “what sound does Peter hear?” Both keyed squeaky notes and the lure “Mr. Wren’s scolding” occur; Peter responds to the scolding. | Specify the treetop sound heard before Jenny identifies Rosebreast. |
| Critical | `pinocchio-t3-005-q1`<br>`pinocchio-t3-005-q3` | Explicitly stated purpose is incorrectly treated as a lure. | Both reject waking the house as the reason for knocking/grabbing the knocker. Sentence 11 says he was “fully determined to awaken the whole house and street.” | Distinguish the preceding emotion from the intended result in the stem. Do not mark the stated purpose wrong. |
| Critical | `fifty-famous-stories-retold-t3-027-r1-q1`<br>`fifty-famous-stories-retold-t3-027-q1` | Eggs and candles are both defensible; the two items also duplicate each other. | Both ask what Mignon put “on the carpet.” She places a candle “At each corner” and eggs on the carpet. Both options are offered. | Ask what she arranged in figures or danced among. Keep only one version. |
| Critical | `andersens-fairy-tales-t3-002-q2` | Overlapping correct cause and lure. | Key: the tree “had grown so large.” Lure: “The tree blocked the hare’s path.” Both explain the obstacle requiring the hare to go around. | Replace the overlapping lure with a clearly unsupported cause. |
| High | `burgess-bird-book-t3-002-q3`<br>`burgess-bird-book-t3-004-q3`<br>`burgess-bird-book-t3-023-q3`<br>`fifty-famous-people-t3-014-r1-q3`<br>`fifty-famous-people-t3-022-r1-q3`<br>`fifty-famous-people-t3-022-q3`<br>`fifty-famous-stories-retold-t3-022-q3`<br>`fifty-famous-stories-retold-t3-026-q3`<br>`fifty-famous-stories-retold-t3-027-r1-q2`<br>`old-granny-fox-t3-001-q2`<br>`winnie-the-pooh-t3-001-q2`<br>`andersens-fairy-tales-t3-004-r1-q3`<br>`pinocchio-t3-005-r1-q3`<br>`wind-in-the-willows-t3-004-r1-q3`<br>`wind-in-the-willows-t3-007-q3`<br>`wonderful-wizard-of-oz-t3-001-q3` | Only two choices; a passage-free response pattern succeeds on 15/16 items. | Each has one lure. `src/engine/items.ts:448–449` preserves the two choices in fixed order. **15/16 = 93.75%** key “We figured it out.” | Recast as four distinct statement/evidence choices. Balance correct classifications and positions. |
| High | `adventures-of-johnny-chuck-t3-001-r1-q1`<br>`adventures-of-johnny-chuck-t3-001-q1`<br>`adventures-of-johnny-chuck-t3-001-q2` | Missing conversational context; `q1` also has a chronology tag mismatch. | After crawling out of a log, Johnny says, “That may be, but there are different kinds of discontent,” with nothing to respond to. `q1` asks what happened “right after” crawling out. | Restore the preceding exchange or choose an intact excerpt. Retag `q1` to `characters.sequence@T3`. |
| High | `burgess-bird-book-t3-004-r1-q1`<br>`burgess-bird-book-t3-004-q2`<br>`burgess-bird-book-t3-004-q3` | A dialogue turn has disappeared. | Peter says he did not know whom else to approach, immediately followed by “‘Snake skins,’ replied Peter.” Jenny never asks the intervening question. | Restore the omitted turn from the original text. |
| High | `burgess-bird-book-t3-012-q1`<br>`burgess-bird-book-t3-012-q2`<br>`burgess-bird-book-t3-012-q3` | Missing referent and response; `q3` additionally assumes repeated behavior absent from the text. | Unintroduced “she”; “Of course you know what she did” jumps to “Yes… She did just that.” `q3` says “keep trying,” although repetition is only hypothetical: “if she repeats that trick this year.” | Introduce the intruding bird and restore the exchange. Ask about the single documented incident. |
| High | `burgess-bird-book-t3-018-q1`<br>`burgess-bird-book-t3-018-q2`<br>`burgess-bird-book-t3-018-q3` | Question and answer no longer match; `q2` also tests a stated opinion under a traits/motives tag. | Jenny asks about Brownie’s long bill; Peter answers, “Did I hear him sing!” `q2` asks what Peter thinks about the singing. | Restore the missing question about singing. Retag the opinion retrieval to `details.key-details@T3`. |
| High | `burgess-bird-book-t3-022-r1-q3`<br>`burgess-bird-book-t3-022-q1`<br>`burgess-bird-book-t3-022-q2`<br>`burgess-bird-book-t3-022-q3` | Missing conversational and seasonal context; reference-resolution tag is also misapplied. | “I… stay” jumps to “‘No,’ replied Dotty… Slaty… came along with us.” `r1-q3` asks who appeared behind Peter, rather than identifying the referent of a specified word. | Restore the question and seasonal setting. Retag `r1-q3` as a detail, or explicitly ask whom “a voice” refers to. |
| High | `burgess-bird-book-t3-023-r1-q1`<br>`burgess-bird-book-t3-023-q1`<br>`burgess-bird-book-t3-023-q2`<br>`burgess-bird-book-t3-023-q3` | Missing question creates an unexplained answer. | Snowflake says, “I know all about him.” Next, Snowflake nods and replies, “Not a thing.” | Restore the omitted question and continuous dialogue. |
| High | `fifty-famous-people-t3-004-r1-q2`<br>`fifty-famous-people-t3-004-q1` | The animal reveal and Gilbert’s reply are missing. | “What do you think it was?” is followed by shame without identifying the animal. His mother’s “where have you been?” likewise receives no answer. | Restore both missing passages so readers can understand the mistake and the mother’s response. |
| High | `fifty-famous-stories-retold-t3-003-r1-q1`<br>`fifty-famous-stories-retold-t3-003-q2` | The deadly predicament is omitted. | The shepherd asks what news the abbot brings, then immediately offers help with “your trouble” and to “die in your place.” No trouble has been explained. | Include the abbot’s account, or select another intact episode suitable for T3. |
| High | `winnie-the-pooh-t3-001-r1-q3`<br>`winnie-the-pooh-t3-001-q2`<br>`winnie-the-pooh-t3-001-q3` | Missing departure changes the apparent subject without explanation. | Piglet says, “I’ll go and get it”; the next narrative says “he had a long way to go,” eventually revealing Pooh carrying honey. | Restore Pooh’s departure and honey context, preserving the original text. |
| High | `five-children-and-it-t3-001-r1-q1`<br>`five-children-and-it-t3-001-q3` | Fantasy setup is absent; the questions repeat the same shopping intention. | Jane is “taken out” of an unidentified place; “this… won’t last after sunset” has no established referent or magical rule. Both questions key buying things. | Include the gold/wish setup and sunset condition. Replace one shopping question. |
| High | `heidi-t3-001-q3` | The reply that triggers the question’s event is missing. | Rottenmeier questions the clothing, then reacts, “What are you talking about! Going home!” Heidi’s intervening statement is absent. | Restore Heidi’s reply and identify her in the excerpt. |
| High | `just-so-stories-t3-002-r1-q1`<br>`just-so-stories-t3-002-r1-q3` | Required illustrations are absent. | “He drew this. (12.)” and “drawn this. (13.)” appear without pictures. `r1-q3` distinguishes the latest drawing from a lure describing the earlier one. | Include the public-domain illustrations with accessible descriptions, or select a text-only excerpt. |
| High | `mcguffey-fourth-reader-t3-002-r1-q2`<br>`mcguffey-fourth-reader-t3-002-q3` | Transcription destroys the distinction being taught; main-idea questions also duplicate each other. | Rising and falling inflection both use the identical mark `(')`. Both questions ask the main idea of learning/practising those inflections. | Restore distinct notation and verify rendering. Keep one main-idea item. |
| High | `pinocchio-t3-006-q1`<br>`pinocchio-t3-006-q2`<br>`pinocchio-t3-006-q3` | An orphaned scene transition breaks the passage. | After “Good-by,” an unidentified speaker asks, “And where is the new suit?” No return home or new speaker is introduced. | Restore the transition or end the excerpt before the unrelated question. |
| High | `wind-in-the-willows-t3-002-r1-q2` | The event and object driving the scene are missing. | Toad praises a “Glorious… sight” and “real way to travel,” but no vehicle or preceding incident is identified. Mole’s objection is consequently underexplained. | Include the motorcar/cart incident or choose a self-contained exchange. |
| High | `mcguffey-fourth-reader-t3-001-r1-q2`<br>`mcguffey-fourth-reader-t3-001-r1-q3` | Archaic pronunciation drills and corrupt labels are unsuitable entry-band reading material. | Twenty-five rows include `fib'd'st`, `fabl'd'st`, and `higgl'd'st`; `fi.--Baffle` and `bid...Fabled` contain mismatched labels. Recorded FK is only **1.32**. | Replace with coherent, accessible public-domain prose. If teaching historical pronunciation, correct the notation and provide explicit instruction. |
| High | `wind-in-the-willows-t3-001-r1-q3`<br>`wind-in-the-willows-t3-001-q2` | Unscaffolded specialist vocabulary makes the T2→T3 transition unnecessarily steep. | In 168 words: “wager-boat,” “togs,” “punting,” and “house-boating,” without definitions. Boat vocabulary carries both answers. | Add concise glossary support or precede this with easier excerpts establishing the terms; otherwise reband it. |
| High | `blacky-the-crow-t3-002-q2` | Explicit goal is credited as inference; duplicates `r1-q2`. | Key: visit the henyard while farmers work. Sentence 16 explicitly gives that goal; the explanation admits it is named “at the end.” | Keep one literal goal question, or replace this with an unstated inference. |
| High | `burgess-animal-book-t3-002-q3` | Character motive is assigned to argument/reasons mastery. | “Why does Danny start for school now?” asks about his action, not a reason supporting an author’s stated point. | Retag to `characters.sequence-cause@T3`, or rewrite around an explicit claim and supporting reason. |
| High | `burgess-bird-book-t3-003-r1-q3` | Literal discovery is tagged as inference. | Key: birds can live under bridges. Dear Me explicitly says their home is “under the very bridge you are sitting on.” | Retag to `details.key-details@T3` or ask an unstated conclusion. |
| High | `burgess-bird-book-t3-009-q3` | Explicit explanation is credited as inference. | Key: hide the nest because someone might find it. Text: “somebody might see her and so find our secret.” | Retag causal retrieval or write a genuine inference item. |
| High | `burgess-bird-book-t3-019-q3` | Stated lesson is credited as inference. | Peter explicitly says he has learned “you can’t tell much about folks just by their looks”; the key repeats that discovery. | Retag as a stated detail or require a different, unstated conclusion. |
| High | `burgess-bird-book-t3-021-q2` | Opinion retrieval is assigned to character traits/motives. | “What does Peter think about eating gravel?” → “a bad idea”; his opinion is directly expressed. | Retag to `details.key-details@T3`. |
| High | `burgess-bird-book-t3-024-q3` | The supposed inference is explicitly explained. | Key: scissors-like bill snips seeds out. Text: “I can snip them out”; “my bill is very much like a pair of scissors.” | Retag causal/detail retrieval or ask a conclusion not stated. |
| High | `fifty-famous-people-t3-006-q2` | Explicit reason is credited as inference. | “His soldiers were intent on saving themselves. They could not give him any help.” The key repeats this reason. | Retag to `characters.sequence-cause@T3`. |
| High | `fifty-famous-people-t3-011-q3` | Explicit reason is credited as inference. | Cyrus says, “I am afraid to drink anything that makes men act in that way.” The explanation nevertheless says readers must figure out his reason. | Retag causal retrieval and acknowledge the explicit reason. |
| High | `andersens-fairy-tales-t3-003-r1-q3` | A wish is treated as a prediction of what will actually happen. | Key: the tree will be decorated again. The sole evidence says it “hoped” to be decorated. | Ask what the tree hopes for and target `characters.traits-motives`; reserve prediction for evidence about likely events. |
| High | `red-fairy-book-t3-001-q3` | Trait question is tagged as generic inference and duplicates `r1-q3`. | Both ask what the eldest son’s actions reveal and key “not serious about the task.” `r1-q3` correctly targets traits/motives. | Keep the correctly tagged item and replace this duplicate. |
| High | `red-fairy-book-t3-002-r1-q3`<br>`red-fairy-book-t3-002-q3` | Explicit recognition is credited as inference twice. | Text: the lady disappeared, “and of course Jack knew she was a fairy.” Both items ask what shows she is a fairy and key disappearance. | Keep one causal/detail question or replace with a genuinely unstated inference. |
| High | `wind-in-the-willows-t3-004-r1-q2` | Rat’s explicit complaint is credited as inference. | He mentions “the boating season just beginning” and says Toad is “making us miss such an awful lot.” | Retag causal retrieval. |
| High | `fifty-famous-stories-retold-t3-022-q3` | A specific motive is asserted without evidence. | “The Barmecide was testing Schacabac” is keyed as figured out. The excerpt establishes a pretend meal and a “joke,” without establishing a test. | Include evidence of the test or use a supported statement. |
| Medium | `burgess-bird-book-t3-003-q2` | Explanation directly contradicts the passage. | Explanation: the text “does not say where the home is.” Sentence 14 explicitly locates it under the bridge. | Explain that the location is stated; the inference concerns why Peter overlooked it. |
| Medium | `andersens-fairy-tales-t3-004-q3` | Explanation fails to teach the idiom and gives an irrelevant physical rationale. | “Offer you my hand” is explained as generic romantic charm, with “cannot offer his hand because he is being ironed.” | Explain the expression as offering marriage, using the courtship context. |
| Medium | `wind-in-the-willows-t3-003-r1-q2`<br>`wind-in-the-willows-t3-003-q3` | Explanations overstate a character’s inference; the questions repeat the same reasoning. | “A branch could never make such a neat cut”; “only… metal.” Rat actually says it “Looks as if” metal caused this wound. Both key the clean cut. | Describe Rat’s judgment about this wound, not a universal rule. Keep one question. |
| Medium | `adventures-of-johnny-chuck-t3-005-q2` | Redundant inference item. | Duplicates `adventures-of-johnny-chuck-t3-005-r1-q3`: why Johnny is proud → mate and babies. | Keep one; replace the other with a different demand. |
| Medium | `burgess-bird-book-t3-017-q1` | Redundant detail item. | Duplicates `burgess-bird-book-t3-017-r1-q1`: what is wrong with Redcoat → injured wing, evidence `s12`. | Remove the duplicate. |
| Medium | `burgess-bird-book-t3-021-q3` | Redundant inference item. | Duplicates `burgess-bird-book-t3-021-r1-q3`: identify Mourner as a bird using the same anatomical/behavioral clues. | Keep one identification question. |
| Medium | `fifty-famous-people-t3-022-q1` | Redundant detail item. | Duplicates `fifty-famous-people-t3-022-r1-q1`: what was in the net → golden tripod. | Remove the duplicate. |
| Medium | `fifty-famous-stories-retold-t3-005-q2` | Redundant inference item. | Duplicates `fifty-famous-stories-retold-t3-005-r1-q2`: why the girl cries → unwanted marriage. | Keep one; assess a different demand elsewhere. |
| Medium | `fifty-famous-stories-retold-t3-015-q1` | Redundant reasons question. | Duplicates `fifty-famous-stories-retold-t3-015-r1-q3`: why Caesar was great → conquest/wisdom, same evidence. | Keep the correctly tagged reasons item. |
| Medium | `fifty-famous-stories-retold-t3-016-q1` | Redundant character-priority question. | Duplicates `fifty-famous-stories-retold-t3-016-r1-q1`: Caesar most values being the leader, using the same village/Rome quotation. | Remove the duplicate. |
| Medium | `old-granny-fox-t3-001-q3` | Near-duplicate cause question. | `old-granny-fox-t3-001-q1` asks what sight signals danger; `q3` asks what causes flight. Both key Reddy’s head over the bank and cite `s3–s4`. | Keep one; ask a genuinely independent question. |
| Medium | `old-granny-fox-t3-002-q3` | Redundant inference item. | Duplicates `old-granny-fox-t3-002-r1-q3`: why Granny will not go → tired, aching bones. | Remove the duplicate. |
| Medium | `five-children-and-it-t3-003-q1` | Near-duplicate instruction question. | Repeats the dressing-room answer already tested by `five-children-and-it-t3-003-r1-q1`, adding only the guarding detail. | Replace with a distinct demand. |
| Medium | `pinocchio-t3-005-q2` | Redundant character question. | Same stem as `pinocchio-t3-005-r1-q1`: “What is Pinocchio like in this part of the story?” Both use his impatience and the same evidence. | Keep one version. |
| Medium | `wonderful-wizard-of-oz-t3-001-q1` | Near-duplicate mechanism question. | `wonderful-wizard-of-oz-t3-001-r1-q1` asks how the Head seems alive; both key pulling a thread to move its eyes/mouth, evidence `s12`. | Remove the duplicate. |
| Low | `burgess-animal-book-t3-002-q1`<br>`burgess-animal-book-t3-002-q2`<br>`burgess-animal-book-t3-002-q3` | Passage typo obscures the preposition. | “Paths **though** the tall grass.” | Correct to “through,” checking the source transcription. |
| Low | `burgess-bird-book-t3-009-q1`<br>`burgess-bird-book-t3-009-q2`<br>`burgess-bird-book-t3-009-q3` | Passage transcription errors. | “Go straight **hack** to our nest”; “**spats** and streaks of black.” | Correct to “back” and “spots” after source verification. |
| Low | `burgess-bird-book-t3-017-r1-q1`<br>`burgess-bird-book-t3-017-q1`<br>`burgess-bird-book-t3-017-q2` | Wrong homophone in reading text. | “Of **coarse** Farmer Brown’s boy saw Redcoat.” | Correct to “course.” |
| Low | `fifty-famous-stories-retold-t3-012-q1`<br>`fifty-famous-stories-retold-t3-012-q2`<br>`fifty-famous-stories-retold-t3-012-q3` | Intrusive comma breaks the verb phrase. | “Was**,** pol-ished until…” | Remove the erroneous comma after checking the source. |
| Low | `old-granny-fox-t3-002-r1-q3`<br>`old-granny-fox-t3-002-q1`<br>`old-granny-fox-t3-002-q3` | Modernization introduces incorrect grammar. | “Ached in **everyone of** her old bones.” `scripts/mine/mine.mjs:114` unconditionally replaces “every one” with “everyone.” | Restore “every one”; make modernization context-sensitive. |

- **The length transition is abrupt.** T2 passages have median **73 words** and maximum **143**; T3 has minimum **150**, median **167**, and maximum **282**. The shortest T3 passage is already **2.05×** the T2 median. Add overlapping intermediate excerpts and account for vocabulary and context demands.
- **Extraction preserves sentences while losing meaning.** Missing dialogue turns, unidentified speakers, absent illustrations, and orphaned transitions repeatedly make otherwise simple prose harder. Validate continuous source context, not just sentence boundaries.
- **Inference labels often reward retrieval or speculation.** Explicit reasons are marked inferred, while unsupported motives and wishes are accepted as conclusions. This corrupts evidence of demonstrated skill.
- **Revision items coexist with their originals.** Many `r1` questions duplicate retained questions on the same passage. Deduplicate by stem meaning, answer, and evidence—not merely item ID.
- **Young-reader screening misses conspicuous hazards.** The keyword filter at `scripts/mine/mine.mjs:122` misses phrases such as “burned off,” “beating…with a stick,” “drowned,” and “I want to die.” Screen complete scenes and their framing, including chapter synopses.

## Item audit: T4 mined items + all quant/data items

Examined **183/183 items: all 120 T4 mined items and all 63 data items**, with their complete passages and tables. Found **102 affected items: 67 mined and 35 data**. Overlapping defect counts: **5 invalid or non-unique keys; 18 age-inappropriate content exposures; 12 broken passages, premises, or locators; 44 skill mismatches; 1 passage-free giveaway; 24 items forming 12 duplicate pairs; 10 misleading explanations or definitions; and 3 wording errors**. No numerical key/table mismatches were found in the 63 data items; all 183 items have four distinct choices. Shared defects are grouped below, with every affected item identified.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `five-children-and-it-t4-003-r1-q2`<br>`five-children-and-it-t4-003-q1` | **Keys invent deliberate deception.** The passage establishes confused scientific understanding, not that Cyril knowingly fabricates an excuse. The original item also rejects a defensible sincere-fear interpretation. This teaches unsupported judgments about characters. | Cyril: “I heard father say” and “we should all die of scarlet fever.” Keys: “makes up reasons” / “makes up a clever-sounding excuse.” Explanation asserts “not real scientific worry” without evidence. | Ask what Cyril believes the paper prevents, or what his mistaken terminology reveals about his understanding. Remove the assertion that he is lying. |
| Critical | `heidi-t4-006-q3` | **Two different “it” referents make both key and lure correct.** The stem does not specify which occurrence. | Referenced s4: “if **it** has blown the chair … we shall not get **it** back.” First = **wind**, a lure; second = **chair**, the key. | Quote “we shall not get it back” and identify that occurrence explicitly. |
| Critical | `grimms-fairy-tales-t4-010-q3` | **A lure is also textually supported.** The king wants the knight identified and explicitly prohibits his departure; the broad “Why” stem admits both reasons. | Key: “find out who … [he] was.” Lure: “the knight had broken a rule of the feast.” King: “**That is not allowed; he must appear before me and tell his name.**” | Ask what information the king wants, or replace the rule-breaking lure with a reason the passage contradicts. |
| Critical | `grimms-fairy-tales-t4-012-r1-q2` | **The rejected literal interpretation overlaps the intended meaning.** The paired item actually keys substantially the same interpretation. | Lure: “wear out their shoes by running a lot.” Passage: “**made to run the soles off your shoes**.” Companion `…-q3` keys being “worn out from being forced to run or walk endlessly.” Explanation incorrectly insists it is “not a real wish about shoes.” | Retain one item with the precise meaning “He wishes they would be forced to run until exhausted.” Use distractors that do not describe that punishment. |
| Critical | `blue-fairy-book-t4-011-r1-q1` | **Graphic cannibalism and torture are presented as routine T4 reading.** The question rewards interpreting the killing technique as bravery. | “bodies, skulls and bones”; “choked them”; “stabbed them to the heart”; women punished for refusing “the flesh of their own dead husbands.” | Replace the passage with an age-appropriate public-domain episode demonstrating ingenuity and courage. |
| Critical | `black-beauty-t4-004-r1-q3`<br>`black-beauty-t4-004-q1`<br>`black-beauty-t4-004-q2`<br>`black-beauty-t4-006-q2`<br>`black-beauty-t4-010-r1-q3`<br>`black-beauty-t4-010-q1` | **Graphic animal injuries, plus a child being run over, are unsuitable for automatic T4 assignment without an editorial suitability check.** | `004`: hoof “broken and split down to the very quick.” `006`: “flesh torn open and bleeding,” followed by death being preferable. `010`: “young girl … run over”; blood “soaking into his white coat.” | Select less graphic authentic excerpts that preserve the intended cause, detail, and inference tasks. Reading proficiency should not automatically authorize this material. |
| Critical | `blue-fairy-book-t4-007-q2`<br>`grimms-fairy-tales-t4-013-r1-q3`<br>`grimms-fairy-tales-t4-013-q1`<br>`grimms-fairy-tales-t4-013-q2`<br>`grimms-fairy-tales-t4-013-q3`<br>`red-fairy-book-t4-003-q3` | **Child-eating and fatal violence become instructional targets.** Several questions specifically require processing children as food or killing as deserved punishment. | Snow-White passages: girls are “tender morsels”; bear strikes the dwarf dead. `grimms…q2` keys “his deserved punishment.” `red…q3`: giant “has eaten up all my pages.” | Replace these excerpts and regenerate the questions against suitable public-domain scenes. |
| Critical | `grimms-fairy-tales-t4-009-q1` | **The keyed character lesson explicitly uses torture as evidence of bravery.** | Youth “seized an iron bar and beat the old man till he moaned and entreated him to stop.” Explanation: “beating the old man” shows bravery. | Use another episode demonstrating courage without rewarding prolonged assault as the defining evidence. |
| Critical | `andersens-fairy-tales-t4-002-r1-q1`<br>`andersens-fairy-tales-t4-002-q2`<br>`andersens-fairy-tales-t4-002-q3`<br>`wind-in-the-willows-t4-007-r1-q3` | **Uncontextualized disability stigma and derogatory stereotypes enter the child’s reading stream.** These are not questions examining historical prejudice. | Andersen: “crippled-beggars,” “deformed limbs,” “eternal whine,” “filthiest rags.” Toad: “you know what girls are … Nasty little hussies”; response: “idle trollops.” | Substitute suitable authentic excerpts. Historical prejudice should require an intentionally contextualized lesson, not incidental exposure in unrelated comprehension practice. |
| High | `data-us-temp-q4`<br>`data-co2-q2`<br>`data-global-temp-q3`<br>`data-regions-q3`<br>`data-states-q2`<br>`data-states-q3`<br>`data-jobs-q2`<br>`data-jobs-q3`<br>`data-life-q3`<br>`data-quakes-q3`<br>`data-disasters-q2` | **All 11 T6 quantitative-evidence items test table arithmetic without evaluating a claim.** They award evidence-integration credit for a different skill. | Examples: “How did the average temperature change…?”; “rise by 13.1 ppm?”; “what share … were severe storms?” Their passages supply descriptions, not claims these questions assess. | Retag as `visuals.charts-maps@T6`, or rewrite around a substantive claim with accurate but irrelevant numerical distractors. Update secondary skill weights too. |
| High | `data-river-swings-q2`<br>`data-river-swings-q3`<br>`data-river-periods-q2`<br>`data-river-periods-q3`<br>`data-fargo-snow-q2`<br>`data-fargo-snow-q3`<br>`data-fargo-rain-q2`<br>`data-nd-oil-q2`<br>`data-nd-oil-q3`<br>`data-nd-cass-q2`<br>`data-nd-cass-q3`<br>`data-small-states-q2`<br>`data-small-states-q3` | **Thirteen T7 items bypass the accompanying claims entirely.** Counting, subtracting, or finding extrema cannot establish SAT quantitative-evidence mastery. | “closest to 2,000”; “In how many months”; “gap … largest”; “How many … counties”; “change came closest to zero.” Deleting the passage leaves each task intact. | Move these to appropriate table-reading nodes, or replace them with questions requiring evidence selection relative to the passage’s claim. Remove unsupported inference/evaluation credits. |
| High | `data-river-swings-q1`<br>`data-river-periods-q1`<br>`data-fargo-snow-q1`<br>`data-fargo-rain-q1`<br>`data-nd-oil-q1`<br>`data-nd-cass-q1` | **Six nominal “support the claim” items reduce to numerical proofreading.** All choices express the same supporting relationship; only factual accuracy varies. The claim is unnecessary. | Explanations explicitly concede: “**All four make the same point**”; “**Every choice supports the claim, so only the numbers decide**”; “Every choice would support the gardener.” | Include several numerically accurate choices that differ in relevance or evidential strength. `data-small-states-q1` already demonstrates this: its accurate West Virginia choice fails to support growth. |
| High | `black-beauty-t4-004-r1-q3`<br>`grimms-fairy-tales-t4-003-q3`<br>`heidi-t4-005-q3`<br>`pinocchio-t4-005-r1-q2`<br>`red-fairy-book-t4-002-r1-q1`<br>`wind-in-the-willows-t4-009-q2`<br>`wonderful-wizard-of-oz-t4-005-r1-q3` | **Literal retrieval receives inference or prediction credit.** The requested conclusion is already supplied by the narrator or a character. | Respectively: horses “bear their pain in silence”; king “dreaded lest” the tailor kill him; chair “much too broad”; surprise “made him feel very unhappy”; king notices sadness and thinks of disobedience; Badger has the appearance of nights away; Lion explains the meeting and trouble. Grimm’s explanation even claims this is “never” stated outright immediately after citing it. | Retag as details or stated cause, or write questions whose conclusions are genuinely unstated. Correct Grimm’s explanation. |
| High | `blue-fairy-book-t4-006-r1-q1`<br>`five-children-and-it-t4-001-r1-q2`<br>`heidi-t4-006-r1-q1`<br>`heidi-t4-006-q2`<br>`wonderful-wizard-of-oz-t4-003-r1-q2` | **Momentary feelings are credited as character traits/motives.** These stems ask neither what someone is generally like nor what they want, as the graph specifies. | “How did the Queen feel”; Anthea “tears of joy”; Clara “I am so sorry”; Heidi’s eyes “grew anxious”; Dorothy “was glad.” | Use detail questions for explicitly named feelings and inference questions where feelings must be deduced. Reserve `characters.traits-motives@T4` for traits or goals. |
| High | `grimms-fairy-tales-t4-006-r1-q1` | **A stated action is mislabeled as a trait inference.** The explanation adds the character interpretation after the student has answered a different question. | Stem: “**What does the man do**…?” Key: offers food. Passage directly says, “I have enough to satisfy your hunger.” Target: `characters.traits-motives@T4`. | Ask what the response reveals about him, with trait choices, or retag the existing action question as key details. |
| High | `grimms-fairy-tales-t4-010-q2` | **A one-sentence lookup is tagged as combining details across paragraphs.** It also labels two wrong choices with the days that disqualify them. | “What color armor … second day?” Evidence is only `s11`: “On the second day … a white knight.” Lures say “Red, **like the first day**” and “Black, **like the third day**.” | Retag as key details and remove the explanatory labels, or ask for a comparison requiring multiple days/paragraphs. |
| High | `blue-fairy-book-t4-009-q2`<br>`heidi-t4-005-q2`<br>`wind-in-the-willows-t4-010-q2` | **Pronoun questions rely on sentence labels the reader never sees.** Different occurrences can have different antecedents. | Stems identify only “sentence s18 … she,” “sentence 15 … they,” or “sentence s25 … him.” `src/components/Passage.tsx:52` renders optional **paragraph** numbers; lines 54–55 render sentence text without sentence labels. | Quote the complete target clause or visibly identify the target sentence. Do not require counting punctuation fragments as sentences. |
| High | `andersens-fairy-tales-t4-008-r1-q1`<br>`heidi-t4-003-r1-q1`<br>`heidi-t4-003-q2`<br>`heidi-t4-005-r1-q2`<br>`heidi-t4-005-q1`<br>`heidi-t4-005-q2`<br>`heidi-t4-005-q3`<br>`heidi-t4-008-q1`<br>`heidi-t4-008-q3` | **Missing internal dialogue and transitions break the excerpts.** These are omissions inside the supplied reading, not merely unknown earlier plot. | Snails: “Has she a house?” jumps to “I thank you!” without the answer; explanation nevertheless asserts “she has no house.” Heidi `003` jumps from mother/grandmother listening to a teacher at school. `005` ends “suddenly in a tone of surprise,” then Clara replies to absent speech. `008` says grandmother “said a little sadly,—” but omits her speech before grandmamma responds. | Restore the missing original dialogue and scene transitions, then regenerate sentence IDs, evidence, and questions. Verify continuity after extraction. |
| High | `black-beauty-t4-011-q2` | **The question assumes a final decision the excerpt never shows.** Its explanation turns an unfinished disagreement into a settled outcome. | Stem asks why the party does not take a second cab. The passage ends with the daughter pleading, “**do take a second cab**.” Explanation asserts “the second cab is never taken.” Earlier, “all the cabs were soon engaged” also gives the availability lure textual support. | Ask what the driver says in response to the suggestion, or include the subsequent authentic text establishing the decision and its cause. |
| High | `wonderful-wizard-of-oz-t4-001-r1-q3` | **The stem and choices give away a commonsense answer without reading.** This weakens evidence-based inference measurement. | Stem: why wouldn’t Dorothy’s “**old shoes**” work for a long journey? Key: “already **old and worn out**.” Alternatives concern dress color, size, or Toto’s preference. | Ask for a passage-specific inference about her planned substitution, with alternatives that require checking the text. |
| Medium | `black-beauty-t4-001-r1-q1` ↔ `black-beauty-t4-001-q2`<br>`black-beauty-t4-005-r1-q1` ↔ `black-beauty-t4-005-q2`<br>`blue-fairy-book-t4-009-r1-q1` ↔ `blue-fairy-book-t4-009-q1`<br>`five-children-and-it-t4-003-r1-q2` ↔ `five-children-and-it-t4-003-q1`<br>`grimms-fairy-tales-t4-012-r1-q1` ↔ `grimms-fairy-tales-t4-012-q1`<br>`grimms-fairy-tales-t4-012-r1-q2` ↔ `grimms-fairy-tales-t4-012-q3` | **Six duplicate pairs inflate practice diversity and let remembered answers substitute for fresh comprehension.** | Each pair repeats the same passage, question task, and evidence: first-day **32 miles**; knowledgeable farmer; clever John; Cyril’s alleged excuse; ungrateful dwarf; running the soles off shoes. | Keep one corrected item per pair. Generate replacements testing genuinely different evidence or reasoning. |
| Medium | `heidi-t4-005-r1-q2` ↔ `heidi-t4-005-q1`<br>`heidi-t4-007-r1-q2` ↔ `heidi-t4-007-q2`<br>`red-fairy-book-t4-002-r1-q1` ↔ `red-fairy-book-t4-002-q1`<br>`red-fairy-book-t4-006-r1-q1` ↔ `red-fairy-book-t4-006-q1`<br>`wonderful-wizard-of-oz-t4-002-r1-q2` ↔ `wonderful-wizard-of-oz-t4-002-q1`<br>`wonderful-wizard-of-oz-t4-005-r1-q1` ↔ `wonderful-wizard-of-oz-t4-005-q1` | **Six more duplicate pairs survive regeneration.** Two pairs even credit different skills for essentially the same answer. | Same tasks: Clara wants longer; resemblance causes tears; daughter’s appearance causes suspicion; dog receives **oat cake**; farmer paints **ears first**; Lion wants to live in the forest. The suspicion and ears pairs have different targets. | Deduplicate semantically within each passage, reconcile tags, and replace rather than append regenerated equivalents. |
| Medium | `data-life-simple-q1`<br>`data-life-simple-q2`<br>`data-life-simple-q3`<br>`data-life-simple-q4` | **The simplified table presents period life expectancy as an unconditional prediction for a birth cohort.** Arithmetic is correct, but the surrounding definition teaches an overstatement. | Column: “**Year born**.” Note: “how many years a baby born that year **would live**.” The fuller `cdc-life-expectancy` table correctly adds “**if death rates stayed as they were that year**”; the simplified version drops this condition. | Restore the condition in age-appropriate language and label the column “Year.” Explain that these figures are estimates under that year’s death rates, not measured eventual lifespans. |
| Low | `grimms-fairy-tales-t4-006-r1-q1`<br>`grimms-fairy-tales-t4-006-q2` | **The shared passage contains a grammatically incomplete sentence.** | s11: “**It is lucky for that you have come**.” | Restore the missing wording from a verified source edition and retain an editorial correction record. |
| Low | `data-us-temp-simple-q2` | **Subject–verb agreement error in the stem.** | “How much warmer **was the 2010s** than the 1900s?” | Use “How much warmer **were the 2010s**…” or “How much higher was the average temperature…”. |

Systematic patterns:

- **Regeneration preserves originals:** twelve `r1`/original pairs repeat the same task.
- **Reported reasoning is mistaken for student reasoning:** explicitly stated conclusions receive inference credit.
- **Quantitative validation misses claim dependence:** **30 of 31** quantitative-tagged items fail to require meaningful claim evaluation. A separate **table-only, claim-hidden** check would expose this.
- **Extraction loses continuity:** missing dialogue survives alongside mechanically assigned sentence IDs that are not displayed.
- **Reading difficulty substitutes for suitability:** graphic and derogatory source material reaches T4 without a distinct editorial suitability check.

## Item audit: first 266 T5 items, filtered indexes 0–265

Examined **266/266 items**, including all **138 full passages**. **111 items have confirmed defects**: 8 key-correctness problems, 32 content-suitability problems, 44 skill mismatches, 16 passage/reference defects, 1 passage-free giveaway, 27 redundant items, 5 misleading explanations, 1 weak-lure set, and 11 wording errors. Categories overlap; duplicate counts count the redundant item. Rows below group related defects and use each item’s highest severity. All 266 items have four distinct choices and existing evidence sentence IDs.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `kidnapped-t5-005-r1-q1` | **Wrong speaker makes the key false.** The item attributes the admission of striking David to Mr. Riach. | s9 introduces “one of the men” bringing medicine “which Mr. Riach had prepared.” That man continues speaking in s10–11: “it was me that gave it ye!” | Ask what the unnamed sailor admits. Change the key and explanation to identify that sailor. |
| Critical | `jungle-book-t5-015-r1-q2`<br>`jungle-book-t5-015-q1` | **Invented explosions; a defensible answer is rejected.** The first keys exploding shells. The second rejects a camel explanation and invents an explosion or storm in its explanation. | The excerpt says only “Things like trees…bubbled.” The omitted continuation explicitly identifies loose camels. [Original passage](https://www.gutenberg.org/cache/epub/236/pg236-images.html). | Restore the identifying continuation; key the camels. Replace the second item’s overlapping descriptive answer and correct both explanations. |
| Critical | `anne-of-green-gables-t5-024-r1-q2`<br>`anne-of-green-gables-t5-024-q2` | **Missing dialogue produces a false denial and unsupported concealment inference.** Marilla does not deny that Matthew looks older or hide the seriousness of his condition. | The miner removed Anne’s question, “is Matthew quite well?” Marilla’s “No, he isn’t” answers that question. She openly reports “real bad spells” and being “real worried.” [Original dialogue](https://www.gutenberg.org/cache/epub/45/pg45-images.html). | Restore Anne’s question. Replace both keys about minimizing/concealing illness with questions supported by the restored exchange. |
| Critical | `a-little-princess-t5-005-q1` | **The keyed cause explains waking Becky, rather than waiting.** The available choices omit Sara’s expressed reluctance to disturb her. | “I wish she’d waken herself”; “I don’t like to waken her.” Fear of Miss Minchin’s reaction is introduced with “But.” | Key Sara’s wish to let Becky sleep or wake naturally. Alternatively ask why Sara cannot leave Becky sleeping indefinitely. |
| Critical | `jungle-book-t5-007-r1-q2` | **The key names the wrong attacker.** | Key: “Escaping **Nag’s** strike.” The excerpt names neither attacker for the backward strike; the original identifies **Nagaina**. [Original scene](https://www.gutenberg.org/cache/epub/236/pg236-images.html). | Change the answer to “Escaping the snake’s strike…” or restore the preceding context and name Nagaina. |
| Critical | `jungle-book-t5-016-q3` | **The key adds a false event.** | Key says Vixen “had run off.” In s5, the narrator instead “buttoned her into the breast of my overcoat.” | Remove “who had run off”; explain that Two Tails cannot see the dog concealed in the coat. |
| Critical | `around-the-world-in-eighty-days-t5-006-q2`<br>`around-the-world-in-eighty-days-t5-008-r1-q1`<br>`around-the-world-in-eighty-days-t5-008-r1-q3`<br>`around-the-world-in-eighty-days-t5-008-q1` | **Burning a woman alive is presented as routine comprehension material for ages 9–11.** The excerpts also describe coerced suffering and a drugged victim beside a corpse. | `006`: “burned alive”; “die…like a scurvy dog.” `008`: “quite senseless, stretched out beside her husband’s body”; the wood “instantly took fire.” | Replace these passages with suitable public-domain excerpts testing the same skills. |
| Critical | `jungle-book-t5-011-r1-q1`<br>`jungle-book-t5-011-r1-q2`<br>`jungle-book-t5-011-q3` | **An ethnic insult is left unexamined.** The last two items also repeat the same status inference. | “these **dirty Assamese jungle folk**”; both inference keys say the father considers mahouts superior to hunters. | Replace the excerpt for this audience. Retain only one independently useful question about occupational pride in replacement material. |
| Critical | `around-the-world-in-eighty-days-t5-020-r1-q2`<br>`around-the-world-in-eighty-days-t5-020-r1-q3`<br>`around-the-world-in-eighty-days-t5-020-q1`<br>`around-the-world-in-eighty-days-t5-020-q2`<br>`around-the-world-in-eighty-days-t5-020-q3` | **The passage reinforces a generalized violent stereotype of Sioux people.** Two questions also duplicate earlier items on the same passage. | “savage cries”; “these daring Indians”; boarding trains “according to their habit.” `q2` repeats `r1-q3`’s interrupted duel; `q3` repeats `r1-q2`’s boarding method. | Replace the excerpt with material without the stereotype. Remove the two redundant questions. |
| Critical | `a-little-princess-t5-013-r1-q1`<br>`a-little-princess-t5-013-q1`<br>`a-little-princess-t5-013-q2` | **Racial and religious exoticizing is treated as neutral background.** Two tags also overstate the tested skill. | Becky hopes the family will “all be black,” wear turbans and be “‘eathens.” `r1-q1` asks Sara’s stated view, not the author’s view; `q2` retrieves the explicit “more romantic” motive. | Replace the passage for this audience. Retag the replacement questions according to their actual demands; an author-view question must involve the author’s perspective. |
| Critical | `a-little-princess-t5-023-r1-q1` | **An ethnic stereotype accompanies a literal question mislabeled inference.** | “an agile, soft-footed Oriental like Ram Dass.” The answer is also stated directly: “the…excitement…had brought a flush to Sara’s cheeks.” | Choose another excerpt and tag the causal question as stated cause/effect. |
| Critical | `anne-of-green-gables-t5-020-q1` | **Explicit exclusion based on nationality is unframed.** | “never to let one of those Italians in the house”; “I don’t believe in encouraging them.” | Replace the excerpt for the intended audience; the price-detail skill does not require this material. |
| Critical | `fabre-life-of-the-spider-t5-010-r1-q1` | **The question makes an ethnic caricature its learning objective and falsely credits cross-text comparison.** | People described as “gipsies,” “penniless and rejoicing,” are compared with a spider whose “brats” number hundreds. Target `compare.same-theme` requires **two texts**; only one is supplied. | Replace the passage. Supply two suitable texts for this target, or retag a single-passage comparison. |
| Critical | `lincoln-speeches-and-letters-t5-003-r1-q2`<br>`lincoln-speeches-and-letters-t5-003-r1-q3`<br>`lincoln-speeches-and-letters-t5-003-q1` | **Child whipping is repeatedly quizzed; separate letters are fused.** `r1-q3` also credits literal retrieval as inference; `q1` repeats `r1-q2` and tests sequence rather than cause. | “his mother had found him and had him whipped.” The next paragraph switches to “Dear William.” These are letters from **1846 and 1848**. “About as badly scared” directly supplies `r1-q3`’s answer. [Source boundaries](https://www.gutenberg.org/cache/epub/14721/pg14721-images.html). | Replace the whipping excerpt, preserve document boundaries, remove the duplicate, and retag the nervousness question as retrieval. |
| Critical | `anne-of-green-gables-t5-007-q1` | **The excerpt recommends beating an orphan and includes child-death references without instructional framing.** | “brought up ten children and buried two”; use “a fair-sized birch switch” on “that kind of a child.” | Use another public-domain example of sarcasm suitable for the intended audience. |
| Critical | `jungle-book-t5-008-q2`<br>`kidnapped-t5-007-r1-q1` | **Explicit child-killing content is unnecessary to the tested skills.** The Jungle Book question additionally retrieves an explicitly stated cause. | `jungle-book`: “kill the big man and his wife, and the child”; “frightened as he saw the size.” `kidnapped`: “They’ve murdered a boy already.” | Replace both excerpts; tag a replacement size/fear question as cause/effect if the cause remains explicit. |
| Critical | `fabre-insect-adventures-t5-005-r1-q2`<br>`fabre-insect-adventures-t5-005-q1`<br>`fabre-insect-adventures-t5-005-q2`<br>`fabre-insect-adventures-t5-005-q3` | **Deliberate pet poisoning and prolonged distress dominate the passage.** Four questions expose the same young reader to it. | One cat is “stiff and stark” after poisoning; another arrives with “bloodshot eyes, lips white with foam” and later lies dead on the hearth. | Replace the passage with suitable observation or animal-care material. |
| Critical | `fabre-insect-adventures-t5-017-q1`<br>`jungle-book-t5-006-r1-q2` | **Graphic animal skinning exceeds the requested audience’s ordinary comprehension needs.** | Frog: “Flayed and stuck at the end of a split stick.” Seals: skins “ripped off from the nose to the hind flippers.” | Replace both passages with non-graphic public-domain material. |
| Critical | `fabre-life-of-the-spider-t5-015-q1`<br>`fabre-life-of-the-spider-t5-015-q3` | **Detailed coercion of an exhausted animal becomes the assessment content.** | The restrained bird is “worn with fatigue and driven desperate”; a lever repeatedly raises it so it “flies, falls down and flies up again.” | Replace this passage with a non-cruelty example of a mechanism or cause/effect. |
| High | `a-little-princess-t5-008-q1` | **Stem/choice giveaway bypasses the passage and does not establish irony.** | “Express her feelings ‘in some more lady-like manner’” leads directly to the sole politeness answer. Alternatives concern speaking louder, enjoying the party more, or copying a curtsy. | Ask about an implication that requires the surrounding exchange; provide plausible alternatives about that implication. |
| High | `a-little-princess-t5-025-r1-q2` | **The stem points only to an invisible internal identifier.** | “from sentence **s6**.” The renderer displays sentence text but not IDs: [Passage.tsx:55](../src/components/Passage.tsx:55). | Quote the relevant sentence in the stem or visibly number sentences. |
| High | `anne-of-green-gables-t5-022-q2` | **Invisible reference plus redundant assessment.** | “In sentence **s10**…”; its answer repeats `anne-of-green-gables-t5-022-r1-q2`: Diana’s appearance matters less because she is not performing. | Quote the sentence and keep one question, or test a different relationship. |
| High | `lincoln-speeches-and-letters-t5-002-r1-q1`<br>`lincoln-speeches-and-letters-t5-002-q1`<br>`lincoln-speeches-and-letters-t5-002-q3`<br>`lincoln-speeches-and-letters-t5-004-r1-q1`<br>`lincoln-speeches-and-letters-t5-006-r1-q1`<br>`lincoln-speeches-and-letters-t5-006-r1-q2` | **Different documents are silently joined, creating false continuity.** `002` also contains two retrieval questions tagged inference; `004` introduces a spelling error. | `002`: Anderson letter → Stuart letter. `004`: Herndon letter → Johnston letter. `006`: family letter → law-lecture notes, called “this letter” by the question. `004` changes “any one day” to “anyone day.” [Original document boundaries](https://www.gutenberg.org/cache/epub/14721/pg14721-images.html). | Split at source headings and retain accurate document labels. Regenerate questions; retag `002-r1-q1` and `002-q3`, whose answers are directly stated. Restore “any one day.” |
| High | `kidnapped-t5-018-q3` | **Missing quoted material and literal retrieval mislabeled inference.** | “the lines in our Scotch psalm:—” is followed by no psalm. The answer is already explicit: soldiers pass “on the other side; so that our rock continued to be our shield.” | Restore a continuous excerpt, including the psalm or a clean boundary. Retag as stated cause/effect. |
| High | `a-little-princess-t5-003-q2`<br>`a-little-princess-t5-025-q1` | **Literal actions receive interaction-skill credit; explanations add errors.** | `003`: “grave face,” “determined not to be rude.” Explanation incorrectly locates warm cheeks in s10–11 instead of s8. `025`: “Go home at once” is explicit; explanation invents a claim to “apologize” and an established “real purpose.” | Retag as `details.key-details`, or ask how one character changes another’s behavior. Correct the explanation citations and remove invented motives. |
| High | `a-little-princess-t5-016-q1` | **Explicit motive is credited as inference.** | Asked why Ram Dass watches Sara; he says “to see that she is safe.” | Retag as stated cause/effect or ask for a genuinely unstated conclusion. |
| High | `anne-of-green-gables-t5-009-r1-q1`<br>`anne-of-green-gables-t5-013-r1-q2`<br>`anne-of-green-gables-t5-014-r1-q1`<br>`anne-of-green-gables-t5-015-r1-q1` | **Retrieval is mislabeled inference or “stated versus meant.”** | Respectively: “nor so sorry…as I did”; “I couldn’t love anybody as I love you”; “sweeter…if he had felt the sting”; “you and Diana nearly frightened…Miss Barry.” These directly supply the keyed conclusions. | Retag as details/change/cause questions, or replace with questions requiring an unstated conclusion. |
| High | `anne-of-green-gables-t5-018-r1-q2`<br>`anne-of-green-gables-t5-019-q2`<br>`anne-of-green-gables-t5-021-r1-q2`<br>`anne-of-green-gables-t5-022-r1-q2` | **Directly expressed causes and feelings inflate inference mastery.** | Respectively: upbringing was “Marilla’s exclusive duty”; “only because I’m tired”; Anne speaks “joyously”; Diana is not performing, “so her appearance was of minor importance.” | Retag the cause questions as cause/effect and the named feeling as details, or rewrite the questions. |
| High | `around-the-world-in-eighty-days-t5-012-q2` | **The supposedly inferred motive is explicitly stated.** | “he dared not, **for he wished to preserve the spark of hope**.” | Retag as stated cause/effect. |
| High | `fabre-insect-adventures-t5-004-q3`<br>`fabre-insect-adventures-t5-009-r1-q3`<br>`fabre-insect-adventures-t5-009-q1`<br>`fabre-insect-adventures-t5-014-q3`<br>`fabre-insect-adventures-t5-016-r1-q2` | **The questions award inference/irony credit for stated information.** | `004`: food “will be the common property” of both broods. `009`: narrator explicitly fears a wound, then explicitly calls the movements “enthusiasm of victory.” `014`: “trusting their leader.” `016`: “for fear of the same laughter.” | Retag as details or stated cause/effect. The narrator correcting a mistaken belief is not, by itself, irony or a gap between what someone says and means. |
| High | `fabre-insect-adventures-t5-024-r1-q2`<br>`fabre-insect-adventures-t5-024-q2` | **Both inference questions retrieve the same stated purpose.** | Door stays ajar “**so that the Spider may escape at any time**.” Both keys paraphrase this. | Keep one stated cause/effect item; replace the other with a distinct reading demand. |
| High | `fabre-life-of-the-spider-t5-002-q3`<br>`fabre-life-of-the-spider-t5-021-r1-q1`<br>`fabre-life-of-the-spider-t5-024-r1-q1` | **Author-stated purpose/conclusions are credited as strongest inference.** | Respectively: “so as to judge…the virulence”; “The Spider, therefore, is incapable of recognizing her web”; “most certainly the mother’s doing, a deliberate piece of work.” | Retag as details/purpose retrieval or ask for a conclusion the author has not already supplied. |
| High | `jungle-book-t5-007-q2`<br>`jungle-book-t5-012-q1`<br>`jungle-book-t5-013-q2`<br>`jungle-book-t5-016-r1-q2`<br>`jungle-book-t5-016-q2` | **Literal facts and reasons are labeled inference.** `007-q2` also duplicates the confidence question, misnames Nagaina, and contradicts its own evidence. | “It gave him confidence”; “Many elephants must have gone that way”; “for he knew…a feast”; “I never let her know that I understood”; “or she would have taken…liberties.” Yet `007-q2` says the feeling is never directly stated. | Retag the questions. Fix Nag/Nagaina, remove the false explanation, and retain only one confidence question. |
| High | `kidnapped-t5-004-q1`<br>`kidnapped-t5-013-q1`<br>`kidnapped-t5-019-r1-q2`<br>`kidnapped-t5-020-q2` | **Literal speech, stated reasoning and explicit descriptions receive higher-level skill credit.** | `004`: whisper directly says “he means mischief.” `013`: narrator explicitly remembers rain and judges the hat protected. `019`: smoke is “not dissimilar in colour.” `020`: prince is “gracious” and “often drunk.” | Retag as details or stated cause/effect. For `pov.stated-vs-meant`, ask about an implication rather than simply retrieving whispered words. |
| High | `lincoln-speeches-and-letters-t5-001-q2`<br>`lincoln-speeches-and-letters-t5-005-r1-q3` | **Strongest-inference answers restate explicit assertions.** | `001`: “it will require the people to be united…attached to…laws…and generally intelligent.” `005`: “idled away all your time”; “Your thousand pretences…are all nonsense.” | Retag as details, or ask for a conclusion that requires reasoning beyond those assertions. |
| Medium | `fabre-life-of-the-spider-t5-002-q1` | **Explanation gives the wrong death timeline.** | Explanation: “dying over about half an hour.” Passage: death is then “imminent”; movements continue “till the morrow,” and only afterward “everything ceases.” | Say deterioration becomes evident within half an hour and movement continues until the following day. |
| Medium | `anne-of-green-gables-t5-009-q2`<br>`anne-of-green-gables-t5-014-q2`<br>`anne-of-green-gables-t5-015-q2` | **Near-duplicate questions reuse the same answer-bearing event.** | Respectively repeat `009-r1-q1`’s improved opinion, `014-r1-q1`’s resentment of Gilbert’s congratulations, and `015-r1-q2`’s reason for Miss Barry’s temper. The last pair asks essentially “Why/What caused…terrible temper?” | Keep one item per repeated demand; replace the others with independently assessable questions. |
| Medium | `around-the-world-in-eighty-days-t5-011-q3`<br>`around-the-world-in-eighty-days-t5-012-q1`<br>`around-the-world-in-eighty-days-t5-013-q1`<br>`around-the-world-in-eighty-days-t5-014-q1`<br>`around-the-world-in-eighty-days-t5-017-q1`<br>`around-the-world-in-eighty-days-t5-025-q2` | **Six near-duplicates provide little independent evidence of progression.** | Match earlier items on the same passages: `011-r1-q1`—opposite storm reactions; `012-r1-q1`—storm delay; `013-r1-q2`—pilot surprised by resolve; `014-r1-q2`—Shanghai distance; `017-r1-q1`—cards prevent meeting; `025-r1-q3`—controlling emotion. | Deduplicate by evidence and reasoning demand, retaining one of each pair. |
| Medium | `fabre-insect-adventures-t5-006-q1`<br>`fabre-insect-adventures-t5-012-q1`<br>`fabre-insect-adventures-t5-014-q1` | **Repeated lookup items; the depth question also has two non-distance lures.** | `006-q1` exactly repeats `006-r1-q1`, including all choices. `012-q1` repeats cedar with the same lures. `014-q1` repeats three inches; alternatives include “Two hours” and “About a hundred.” | Remove the duplicates. For any retained depth item, make all four choices plausible distances. |
| Medium | `fabre-life-of-the-spider-t5-017-q1`<br>`fabre-life-of-the-spider-t5-021-q1`<br>`fabre-life-of-the-spider-t5-024-q3` | **Repeated demands on the same passages.** `017` also contains a passage typo. | `017` repeats `r1-q1`’s spared suspension-cable; `021` repeats the main-idea assessment in `r1-q2` and conclusion in `r1-q1`; `024` repeats `r1-q3`’s protective leaf wrapper. Passage `017`: “As **goon** as…” | Remove redundant items; correct “goon” to “soon” in the shared passage. |
| Medium | `kidnapped-t5-017-q1`<br>`kidnapped-t5-023-q3`<br>`kidnapped-t5-024-q2` | **Near-duplicates retest identical events or changes.** | Respectively repeat `017-r1-q1`—wreck announcement sends Campbells running; `023-r1-q1`—Alan’s calculated anger; `024-r1-q3`—David gains confidence. | Retain one question for each demand and replace the others. |
| Medium | `lincoln-speeches-and-letters-t5-007-q2`<br>`lincoln-speeches-and-letters-t5-013-q1` | **Repeated argument questions.** The second also drops an essential logical condition. | `007-q2` repeats `007-r1-q2`: advance payment reduces interest. `013-q1` repeats `013-r1-q2`: indifference to slavery. The passage limits its objection to someone who “does see a wrong in it.” | Deduplicate. Include “if they believe slavery is wrong” in the retained slavery question. |
| Low | `fabre-life-of-the-spider-t5-017-r1-q1`<br>`fabre-life-of-the-spider-t5-017-r1-q2`<br>`fabre-life-of-the-spider-t5-017-q3` | **Shared passage typo; one stem also misidentifies a declarative sentence as a question.** | “As **goon** as the site…”; `q3` calls “That is the question” the passage’s question. | Correct “soon”; refer instead to the actual preceding question about patching the web. |
| Low | `jungle-book-t5-001-r1-q1` | **Introduced pronoun error.** | Stem, answer and explanation call Bagheera “she.” The original consistently identifies Bagheera as male. [Source](https://www.gutenberg.org/cache/epub/236/pg236-images.html). | Use “he/his” consistently. |
| Low | `kidnapped-t5-002-r1-q2` | **The stem changes David’s condition for accepting help.** | Stem: favors he “hasn’t earned.” Passage: favors “not **freely given**.” Earned assistance and willingly offered assistance are different. | Replace with “favors that are not freely given.” |
| Low | `kidnapped-t5-010-q1` | **Ungrammatical verb form in the passage.** | “I soon **begun** to find that I was moving.” | Correct to “I soon began,” recording the editorial correction. |
| Low | `lincoln-speeches-and-letters-t5-013-r1-q2` | **The stem overgeneralizes Lincoln’s conditional argument.** | It asks why “a person” cannot logically be indifferent; s6 expressly allows that position for someone who sees nothing wrong in slavery. | Ask why someone **who believes slavery is wrong** cannot consistently claim indifference. |

Systematic patterns:

- **Stated information repeatedly earns inference credit.** This conflicts with `infer.figure-out`’s requirement to work out something the text does not say, and can advance students without demonstrating the intended skill. [graph.ts:103](../src/graph/graph.ts:103)
- **Extraction loses meaningful boundaries:** omitted dialogue, missing quotations and merged documents lead question writers to invent continuity or explanations.
- **Many `r1` additions coexist with near-identical earlier questions.** Deduplication needs to compare evidence and reasoning demands, not just wording.
- **Content suitability is not reliably separated from reading difficulty.** Advanced reading ability does not make graphic cruelty, child-killing material or ethnic stereotyping suitable for the intended audience.
- **Explanations need independent checking.** Several assert that information is unstated when it is explicit, or add identities, motives and timelines unsupported by the passage.

## Item audit: T5 indexes 266–531 — last 266 items

Examined **266/266 items**, in filtered file order, with all **122 full passages**: `531 − 266 + 1 = 266`. **123 items have substantiated defects**: 7 key/answer-uniqueness problems, 2 harmful-content exposures, 40 skill mismatches, 23 broken-context/reference problems, 1 stem giveaway, 14 misleading explanations, 66 items participating in duplicate/near-duplicate pairs, and 6 wording errors. Categories overlap. Highest severity per item: **9 Critical, 58 High, 51 Medium, 5 Low**. All 266 items have exactly four choices. Rows group items sharing the same defect; sentence IDs below identify bank evidence, not visible UI labels.

| Severity | Item id | Defect | Evidence (short quote) | Fix |
|---|---|---|---|---|
| Critical | `swiss-family-robinson-t5-010-r1-q1`, `swiss-family-robinson-t5-010-q1` | Uncontextualized ethnic slur in a passage for children; the first item repeats it in a generated distractor. | Passage: “due to the Hottentots.” Distractor: “The Hottentots had ordered him…” The term is marked offensive by [Merriam-Webster](https://www.merriam-webster.com/dictionary/Hottentot). | Replace this excerpt with suitable public-domain text; remove the generated slur-bearing distractor. |
| Critical | `swiss-family-robinson-t5-007-r1-q2` | Wrong key rewards the father’s discarded suspicion instead of what he discovers. | Key: Ernest “had probably fallen asleep.” Subsequently: “I’ve caught a fish!” Father sees him holding the rod. “Practicing his fishing skills” is a lure. | Key fishing; explain how the discovery corrects the father’s suspicion. |
| Critical | `tom-sawyer-t5-008-r1-q1` | Unsupported fear explanation is keyed as fact. | Key: hiding “that something scared them.” Before the storm, the boys are pale, asleep, and decline their pipes. Nothing identifies a frightening event. | Restore sufficient smoking context and key sickness from smoking, or replace the question. |
| Critical | `swiss-family-robinson-t5-018-q3` | Two answers name the same animal. | Key: “A capybara.” Lure: “A wild water hog.” [Water-hog is another name for capybara](https://webstersdictionary1828.com/Dictionary/water-hog). | Replace the synonymous lure. Also deduplicate against `swiss-family-robinson-t5-018-r1-q1`. |
| Critical | `tom-sawyer-t5-003-r1-q2` | Both impatience and fear are supported; explanation also contradicts the passage. | Key: “restless and impatient.” Lure: “frightened of ghosts.” Text: “restless impatience,” “Evidently spirits were abroad,” and “made Tom shudder.” Explanation falsely says impatience is never stated and describes tossing that Tom avoids. | Narrow the stem to a particular moment; replace the defensible lure and correct the explanation. Do not credit inference for the named feeling. |
| Critical | `merry-adventures-of-robin-hood-t5-021-q1` | The excerpt does not uniquely establish sarcastic rather than sincere admiration. | Lure: Robin admires the man’s cleverness. Passage calls him “the slyest old fox” and praises his “cunningness”; the setup establishing Robin’s deception is missing. Explanation simply asserts that laughter proves sarcasm. | Restore the deception setup and ask about the resulting irony, or use a less ambiguous quotation. |
| Critical | `lincoln-speeches-and-letters-t5-025-q1` | Key invents a reason from chronological sequence. | Asked **why** she was ordered away; key says she waited many hours. Text says she waited unsuccessfully and “had at length been ordered away,” without giving the servants’ reason. | Ask what happened after her unsuccessful wait; do not turn “after” into “because.” |
| Critical | `lincoln-speeches-and-letters-t5-021-r1-q1` | The metaphorical lure restates the keyed remedy. | Key: supporting gradual emancipation. Lure: having “broken the lever of power sooner.” Lincoln links perpetuating slavery to rebel power, then urges “Break that lever.” | Replace the lure with a genuinely different policy, or explicitly ask which March resolution Lincoln names. |
| High | `lincoln-speeches-and-letters-t5-022-r1-q3`, `lincoln-speeches-and-letters-t5-022-q2`, `lincoln-speeches-and-letters-t5-022-q3` | Two different letters are presented as one continuous passage. The latter two stems also reference invisible IDs; `q2` retrieves an explicitly stated recommendation while tagged inference. | “Complaining letters northward” ends the Belmont letter; “I have just read yours…” begins the Greeley letter. Their separate headings are present in the [source](https://www.gutenberg.org/files/14721/14721-h/14721-h.htm). Stems use `s6` and `s1 through s4`. | Split at the document boundary, replace IDs with quotations, and retag `q2` as retrieval. |
| High | `lincoln-speeches-and-letters-t5-023-r1-q3`, `lincoln-speeches-and-letters-t5-023-q3` | A private letter and a public speech are silently spliced together. | “Not to the public, but to you alone” immediately precedes “I appear to say but a word.” The [source](https://www.gutenberg.org/files/14721/14721-h/14721-h.htm) separates the Hahn letter from the Sanitary Commission address. | Create separate passages with their original document headings. |
| High | `little-women-t5-005-r1-q1`, `little-women-t5-005-q1` | Deleted dialogue obscures the joke’s referents. `q1` additionally labels an explicit feeling as inference; the revision’s explanation wrongly treats teasing as necessarily nonfactual. | “Nearly seventy” jumps to “There isn’t any.” The omitted reply is “Of course we meant the young man.” The text explicitly says “hide the merriment.” See the [original dialogue](https://www.gutenberg.org/files/514/514-h/514-h.htm). | Restore both omitted turns; explain Meg’s switch between grandfather and grandson. Retag the merriment question as retrieval. |
| High | `little-women-t5-016-r1-q2`, `little-women-t5-016-q2` | A deleted turn removes the scene transition and leaves an answer without its question. | After Jo rubs her nose, Amy suddenly answers “Just as you please.” The [source](https://www.gutenberg.org/files/514/514-h/514-h.htm) includes Jo asking how to behave as they approach a third mansion. | Restore that sentence and dialogue turn so the next visit and Amy’s answer make sense. |
| High | `tom-sawyer-t5-004-q2` | Missing dialogue breaks the exchange. | “What did make him act so?” receives “Yes’m… I believe they do.” The [source](https://www.gutenberg.org/files/74/74-h/74-h.htm) includes Tom’s explanation and Aunt Polly’s “They do, do they?” between them. | Restore the omitted turns; preserve dialogue continuity during extraction. |
| High | `merry-adventures-of-robin-hood-t5-021-r1-q1` | The key requires information cut from the passage. | Key specifies **gold** hidden in shoes. The excerpt begins “When the Corn Engrosser had told this” without including what he told. The [preceding source paragraph](https://www.gutenberg.org/files/10148/10148-h/10148-h.htm) explicitly identifies the gold and concealed compartments. | Include the preceding paragraph and ask an inference not already disclosed by it. |
| High | `treasure-island-t5-010-r1-q1`, `treasure-island-t5-010-q1` | Both duplicate stems misidentify the narrator as Jim. | Both ask about “Jim and Hunter.” The [source chapter](https://www.gutenberg.org/files/120/120-h/120-h.htm) is narrated by the doctor and explains that Jim has already gone elsewhere. | Replace Jim with Dr. Livesey, identify the narrator in the excerpt, and retain one question. |
| High | `little-women-t5-009-r1-q3` | Explicit characterization earns inference credit; stem uses an invisible ID. | Text: Beth “took a hopeful view of everything.” Key: she finds something hopeful in dull situations. Stem: “comment in s3.” | Retag as `details.key-details@T5`; quote the relevant sentence. |
| High | `little-women-t5-021-r1-q2` | The narrator explicitly supplies the supposedly inferred feeling; stem uses an invisible ID. | Text: Amy “knew her power and enjoyed the knowledge.” Key repeats that she enjoys her power over Fred. Stem references `s4`. | Retag as retrieval or ask an unstated conclusion; replace the ID with a quotation. |
| High | `little-women-t5-025-q3`, `merry-adventures-of-robin-hood-t5-016-q3`, `merry-adventures-of-robin-hood-t5-017-q3`, `swiss-family-robinson-t5-003-q2`, `swiss-family-robinson-t5-021-r1-q2`, `swiss-family-robinson-t5-021-q3`, `treasure-island-t5-009-r1-q2` | Stems direct students to internal sentence IDs that the reading pane never displays. | References include “s6 through s9,” “s1-s2,” and “sentence s3.” [Passage.tsx:53](../src/components/Passage.tsx:53) renders sentence text without sentence labels. | Quote the target text in each stem, or implement consistent visible sentence numbering. |
| High | `merry-adventures-of-robin-hood-t5-009-r1-q2` | Explanation assigns Little John’s weight to Robin; the stem also references invisible `s6`. | Little John says “fatness on **my** joints” and “**my** abiding with the Sheriff.” Explanation calls this “Robin’s ‘fatness.’” | Correct the speaker/reference and explain the reciprocal teasing; quote Robin’s response instead of using `s6`. |
| High | `lincoln-speeches-and-letters-t5-021-q3` | Author-purpose task is credited to main idea. | Stem: “What is Lincoln mainly trying to persuade the legislators to do?” Target: `central.main-idea@T5`. | Retag as `pov.author-purpose@T5`. |
| High | `little-women-t5-011-r1-q3`, `little-women-t5-011-q3` | Explicit religious reasons are credited as inference. | Esther directly says she wants the beads “to pray with” and that this “would be pleasing to the saints.” Both keys paraphrase those statements. | Retag as `details.key-details@T5` or `argument.reasons@T5`. |
| High | `little-women-t5-017-r1-q2`, `little-women-t5-017-q2` | Duplicate literal cause questions both credit inference. | “As your grandpa was poorly, I didn’t like to worry him by asking.” Both keys repeat that reason; `q2` even has `kind: "stated"`. | Retain one and retag as `characters.sequence-cause@T5`. |
| High | `merry-adventures-of-robin-hood-t5-007-q3` | Explicit motivation is mislabeled inference. | “For he liked the Steward because of his talk of the wine and of the ten shillings” supplies the complete key. | Retag as `characters.sequence-cause@T5`. |
| High | `merry-adventures-of-robin-hood-t5-014-q1` | Stem gives away the answer and tests paraphrase instead of inference. | Stem already says the Friar chuckles “as though he were enjoying some goodly jest.” Key: he secretly finds something amusing. | Ask what his amusement suggests about his professed humility, using plausible competing interpretations. |
| High | `merry-adventures-of-robin-hood-t5-019-r1-q2` | A stated reason is credited as inference. | The Friar stops “for he could stand the shaking no longer.” The key paraphrases the uncomfortable ride. | Retag as `characters.sequence-cause@T5`. |
| High | `merry-adventures-of-robin-hood-t5-020-r1-q3` | Named emotion is credited as inference; explanation falsely says it is unstated. | Text: “danced **for joy**.” Explanation: excitement is shown “rather than a stated feeling.” | Retag as retrieval and acknowledge that joy is explicitly named. |
| High | `merry-adventures-of-robin-hood-t5-022-r1-q3` | Listing advice is credited to finding supporting reasons. | Stem asks “what two lessons”; text lists “First, be more honest. Second, be not so bold…” Target: `argument.reasons@T5`. | Retag as `details.key-details@T5`. |
| High | `merry-adventures-of-robin-hood-t5-024-q3` | Sequence question is assigned to the cause-and-effect node. | Stem: “What happened right before…?” The graph explicitly says `sequence-cause` is cause/effect only. | Retag as literal detail, or rewrite to ask a supported cause. |
| High | `secret-garden-t5-010-q2` | Directly stated cause earns inference credit. | “The robin pleased him so much that he smiled.” Key: delighted by Mary’s robin story. | Retag as `characters.sequence-cause@T5`. |
| High | `secret-garden-t5-011-q3` | Comparing two stated conditions is credited as character interaction. | Stem compares Colin’s mood with Mary’s behavior; key repeats “brighter” versus “stiff and silent.” It does not ask how either affects the other. | Retag as `details.key-details@T5`, or ask how the doctor’s arrival affects Mary. |
| High | `swiss-family-robinson-t5-018-r1-q2` | Explicit purpose is credited as inference; duplicates `swiss-family-robinson-t5-018-q2`. | Text says cleaning the carcass “would make it lighter.” Both keys: “To make it lighter to carry.” | Keep the cause-tagged version and remove this duplicate. |
| High | `swiss-family-robinson-t5-022-r1-q3` | Direct causal retrieval is credited to strongest inference. | “As our cellar was now well stocked… and our other preparations were completed, I was able…” Item itself says `kind: "stated"`. | Retag as `characters.sequence-cause@T5`. |
| High | `swiss-family-robinson-t5-024-r1-q1`, `swiss-family-robinson-t5-024-q1` | Duplicate identification questions credit inference although the animal is named. | “I recognized… the cachalot whale.” Both ask what the supposed rock actually was. | Retain one and retag as `details.key-details@T5`. |
| High | `tom-sawyer-t5-001-q2` | Literal dialect vocabulary is assigned to figurative language; passage also contains a duplicated word. | “Marvel” denotes the offered marble; there is no idiom, simile, or metaphor. Passage: “only a a minute.” | Retag as contextual vocabulary; remove the duplicated article with a logged transcription correction. |
| High | `tom-sawyer-t5-009-r1-q2`, `tom-sawyer-t5-009-q2` | Near-duplicate questions credit inference for explicitly stated envy. | “They were consuming with envy, nevertheless.” Keys repeat secret envy/jealousy. | Retain one retrieval item, or ask a genuinely unstated consequence of the boys’ behavior. |
| High | `tom-sawyer-t5-012-r1-q2` | Explicit exhaustion is treated as an inferred cause; explanation denies the causal statement. | “For the young people were as subdued and still as people usually are who are nearly tired to death.” | Retag as `characters.sequence-cause@T5`; remove the claim that the cause is unstated. |
| High | `treasure-island-t5-001-q1` | Explicit explanation of obedience earns inference credit. | “So utterly terrified of the blind beggar that I forgot my terror of the captain.” The key repeats that relationship. | Retag as `characters.sequence-cause@T5`. |
| High | `treasure-island-t5-003-r1-q2` | Retrieving the narrator’s conjecture is mislabeled as making an inference. | Text already says the men paused “as if they were surprised to find the door open”; the key reproduces that conjecture. | Ask what explanation the narrator offers and retag as retrieval. |
| High | `treasure-island-t5-006-q1` | A literal reported-speech question is credited to irony/unstated meaning. | Stem asks what Arrow **said**; key repeats his denial of drinking anything but water. Target: `pov.stated-vs-meant@T5`. | Retag as `details.key-details@T5`, or ask how his denial conflicts with observed behavior. |
| High | `treasure-island-t5-007-r1-q3`, `treasure-island-t5-007-q3` | Duplicate paraphrases of explicitly stated mixed feelings receive two inference tags. | He has “taken a downright fancy” to the ship but says “I don’t like the cruise.” Both keys combine those statements. | Retain one retrieval item; do not count it as both ordinary and strongest inference. |
| High | `treasure-island-t5-010-r1-q2`, `treasure-island-t5-010-q2` | Near-duplicate defense questions credit strongest inference for stated advantages. | The fence is “too open to shelter the besiegers”; defenders “stood quiet in shelter and shot the others.” | Retain one cause/detail item, or ask an unstated tactical implication. |
| High | `treasure-island-t5-012-r1-q3` | A phrase paraphrase is credited as inference about leadership. | Text: “Job Anderson… at their head.” Key: “leading the group.” | Retag as retrieval or contextual phrase meaning. |
| High | `treasure-island-t5-014-r1-q2`, `treasure-island-t5-014-q3` | Near-duplicate motive questions credit inference for the captain’s explicit suspicion. | “Ten to one this is a trick.” Both keys say he suspects a trick. | Retain one `characters.sequence-cause@T5` item. |
| High | `treasure-island-t5-015-q2` | The cross-paragraph skill can be bypassed through a direct answer sentence. | Stem requires “Combining” reports, but s17 states “the attack would be developed from the north”; s21 again names the north side. | Retag as retrieval, or use an authentic excerpt that ends before the stated conclusion. |
| High | `treasure-island-t5-017-q1` | Explicit narrator conclusion is credited as student inference; duplicates `treasure-island-t5-017-q3`. | “It became plain to me that nobody was steering.” Key: “No one is steering the ship.” | Remove this duplicate or retag as retrieval; retain the cause question. |
| High | `treasure-island-t5-025-r1-q3`, `treasure-island-t5-025-q1` | Duplicate sailor-identification questions credit inference for a directly stated identification. | George Merry says “He was a seaman.” Both keys answer sailor. | Retain one reported-detail item; an inference version needs evidence without the supplied conclusion. |
| Medium | `merry-adventures-of-robin-hood-t5-018-q1` | Explanation overstates the financial conclusion. | It concludes Richard “cannot pay **any amount**” because £300 and £400 are equally unaffordable. Inability to afford either does not establish zero funds. | Say he cannot afford either demanded sum; remove the absolute claim. |
| Medium | `swiss-family-robinson-t5-016-q2` | Explanation supports a different relationship from the keyed definition. | Key: fuller's earth can “make soap.” Explanation: it can be used “in place of soap.” Substitution does not establish manufacture. | Key a substance used for cleaning instead of soap, matching the contextual evidence. |
| Medium | `swiss-family-robinson-t5-025-r1-q1` | Explanation turns a qualified appearance into established identity. | Text: “by his dress **apparently** a young English naval officer.” Explanation says Fritz leads out a young naval officer without qualification. | Describe a youth dressed like an officer and introduced as Edward Montrose. |
| Medium | `treasure-island-t5-021-r1-q3`, `treasure-island-t5-021-q3` | Duplicate answers/explanations confuse Jim’s reassuring assumption with proof that his friends are safe. | Explanation says the snoring “prov[es] they were fine.” The next scoped passage reveals pirates occupying the house. | Say Jim **believes** he hears his friends; retain one question. |
| Medium | `treasure-island-t5-024-q1` | Explanation uses an invalid contradiction and misses the timing of the threat. | Hostage protection applies “in the meantime”; the promised “share” comes **after** obtaining ship and treasure. Keeping someone hostage now does not contradict rewarding them later. | Explain the threatening irony using the “last talk” and later-fate language; revise the key to describe that threat. |
| Medium | `little-women-t5-001-r1-q1`, `little-women-t5-001-q1` | Near-identical retrieval duplicates. | Both ask what forms the cave roof; both key “a clothes horse.” | Retain one; replace the other with a distinct reading demand. |
| Medium | `little-women-t5-004-r1-q1`, `little-women-t5-004-q3` | Identical stem and key. | Both ask when servants are absent; both key “After nine o’clock.” | Retain one. |
| Medium | `little-women-t5-006-r1-q3`, `little-women-t5-006-q3` | Reversing cause and effect repeats the same solved relationship. | Both test Snodgrass’s speech causing Tupman to support Laurie’s membership. | Retain one or assess another interaction with different evidence. |
| Medium | `little-women-t5-007-r1-q1`, `little-women-t5-007-q1` | Same commitment and effectively identical choices. | Both key Meg making shirts for her father; both contrast the other sisters’ tasks. | Retain one. |
| Medium | `merry-adventures-of-robin-hood-t5-003-r1-q3`, `merry-adventures-of-robin-hood-t5-003-q1` | Near-duplicate questions ask why the Tinker becomes angry. | Both keys point to discovering his emptied pouch immediately before “sprang to his feet in a rage.” | Retain one and use another evidence relationship for the replacement. |
| Medium | `merry-adventures-of-robin-hood-t5-008-r1-q1`, `merry-adventures-of-robin-hood-t5-008-q1` | Near-identical sarcasm questions. | Both quote the mouse/fainting remark and key “mocking the stranger as weak and overly delicate.” | Retain one. |
| Medium | `secret-garden-t5-001-r1-q1`, `secret-garden-t5-001-q1` | Identical stem; synonymous keys. | Both ask what Mary finds in the cabinet: roughly one hundred ivory elephants. | Retain one. |
| Medium | `secret-garden-t5-017-r1-q1`, `secret-garden-t5-017-q1` | Near-identical inference duplicates. | Both ask why the servants giggle and key amusement at Colin’s commanding manner. | Retain one. |
| Medium | `swiss-family-robinson-t5-002-r1-q2`, `swiss-family-robinson-t5-002-q1` | Near-duplicate interpretations of the same rebuke. | Both use s8–s11 to infer that the father criticizes Ernest for keeping an advantage for himself. | Retain one or ask a distinct question about the oyster-opening sequence. |
| Medium | `swiss-family-robinson-t5-006-r1-q2`, `swiss-family-robinson-t5-006-q3` | Near-identical stem, key, and evidence. | Both ask why the narrator uses a skewer: avoiding the fig’s thorns, s7–s8. | Retain one. |
| Medium | `swiss-family-robinson-t5-007-r1-q1`, `swiss-family-robinson-t5-007-q1` | The weight question repeats the answer already required by the species-and-weight question. | Both key a fifteen-pound salmon using s11. | Retain one; replace the other with a different detail or relationship. |
| Medium | `swiss-family-robinson-t5-008-r1-q2`, `swiss-family-robinson-t5-008-q1` | Same inferred event is tested twice. | Both key Fritz’s harpooned turtle pulling the boat and use the shocks/running-line evidence. | Retain one. |
| Medium | `swiss-family-robinson-t5-014-q1`, `swiss-family-robinson-t5-014-q3` | “Why crops grew” and “who planted them” have the same keyed proposition. | Both answer that Franz and his mother sowed the seeds. | Retain one or ask about a different causal link. |
| Medium | `swiss-family-robinson-t5-017-r1-q3`, `swiss-family-robinson-t5-017-q3` | Near-identical inference duplicates. | Both key Woodlands remaining undisturbed, based on no boa tracks or ape visits. | Retain one. |
| Medium | `swiss-family-robinson-t5-018-r1-q1` | Duplicates `swiss-family-robinson-t5-018-q3`. | Both ask which animal Franz actually shot and key “A capybara,” s12. | Keep one after correcting the synonymous distractor in `q3`. |
| Medium | `swiss-family-robinson-t5-018-q2` | Duplicates the inference-tagged revision on the same passage. | Same purpose and answer as `swiss-family-robinson-t5-018-r1-q2`: cleaning makes the carcass lighter. | Retain this correctly cause-tagged version and remove the revision. |
| Medium | `swiss-family-robinson-t5-024-r1-q2`, `swiss-family-robinson-t5-024-q2` | Near-identical cause questions. | Both ask why the whale prepares to rush the boat; both key its scratched back. | Retain one. |
| Medium | `tom-sawyer-t5-008-r1-q2`, `tom-sawyer-t5-008-q2` | Same figurative phrase and interpretation are tested twice. | Both ask about “the Spirit of the Night had gone by,” using s21 and a passing breeze. | Retain one. |
| Medium | `treasure-island-t5-004-r1-q1`, `treasure-island-t5-004-q1` | Near-identical retrieval duplicates. | Both ask what the opened bundle contains and key “a book and a sealed paper.” | Retain one. |
| Medium | `treasure-island-t5-008-r1-q3`, `treasure-island-t5-008-q3` | Same count is tested twice. | Both ask how many allies the captain counts; both answer seven including Hawkins. | Retain one. |
| Medium | `treasure-island-t5-011-r1-q2`, `treasure-island-t5-011-q2` | Second item substantially repeats the first, adding one detail. | Both identify Joyce as the supplies’ guard; the second adds his six muskets. | Retain the combined question or replace one with a distinct demand. |
| Medium | `treasure-island-t5-016-r1-q1`, `treasure-island-t5-016-q1` | Near-identical stem, key, and distractors. | Both ask who cut down the boatswain; both key Gray against doctor/narrator/red-nightcap choices. | Retain one. |
| Medium | `treasure-island-t5-017-q3` | Repeats the conclusion tested by `treasure-island-t5-017-q1`. | Both key nobody steering as the explanation for the ship’s movements. | Retain this cause question and remove or replace the inference-tagged duplicate. |
| Medium | `treasure-island-t5-022-r1-q1`, `treasure-island-t5-022-q2` | Near-identical count questions. | Both ask how many of six pirates are on their feet; both answer five. | Retain one. |
| Low | `little-women-t5-002-r1-q2` | Duplicated word in displayed passage. | “Have **you you** both got nice pocket handkerchiefs?” | Remove the duplicate and record the transcription correction. |
| Low | `secret-garden-t5-021-r1-q1`, `secret-garden-t5-021-r1-q3` | Source typo creates two malformed sentences in the displayed passage. | “Your appetite. Is improving very much…” | Normalize to “Your appetite is improving…” and record the correction. |
| Low | `tom-sawyer-t5-001-r1-q2` | Duplicated article in displayed passage. | “I won’t be gone only **a a** minute.” | Remove the duplicate and record the correction. |
| Low | `treasure-island-t5-020-r1-q2` | Stem gives the wrong destination for climbing the shrouds. | Stem says “go below deck”; s7 says “regained the deck,” followed separately by “I went below” in s9. | Change the stem to “return to the deck.” |

Systematic patterns:

- **Inference credit often measures paraphrase.** Named feelings, explicit motives, and conclusions already supplied by the narrator are repeatedly assigned to inference nodes, distorting demonstrated progression.
- **Revisions coexist with originals.** The 66 duplicate-affected items represent 33 pairs. Reworded stems frequently reuse the same answer and evidence, overstating content variety.
- **Extraction loses boundaries and short dialogue turns.** Separate documents become one passage, while removed replies break references and scene transitions.
- **Explanations overclaim.** Recurring errors include converting sequence into causation, a character’s belief into fact, and tentative evidence into certainty.
- **Review warnings do not reliably remove defective drafts.** The [stored review for the smoking passage](../src/content/mined/work/T5/tom-sawyer-t5-008.json) already identifies the unsupported fear answer, yet that earlier item remains in `bank.items`.

## T6/T7 mining audit

**Do not promote this output as validated SAT content yet.** I found incorrect or ambiguous questions that pass the gates, incomplete SAT coverage, broken passage boundaries, and validation paths that accept missing checks.

I made no changes. The branch advanced during review, so this report is pinned to **`1d7e12d`**: its passage/work files are unchanged from `e238b2f`, while its mining-script changes are reviewed separately below. Later uncommitted work is excluded.

**Audit extent:** every question record was included in structural checks and replay of its saved reviewer, blind-answer, and no-passage verdicts. I independently checked the semantic defects reported below and all 24 paired-text questions. **I did not independently re-answer all 3,638 attempts**, so this is not an exhaustive semantic certification of every remaining key.

| Count | T6 | T7 | Total |
|---|---:|---:|---:|
| Catalog source works | 13 | 19 | 32 |
| Single passages | 271 | 416 | 687 |
| Additional paired-text work files | 0 | 8 | 8 |
| Current questions | 810 | 1,265 | 2,075 |
| Archived question attempts | 699 | 864 | 1,563 |
| All question attempts inspected mechanically | 1,509 | 2,129 | **3,638** |
| Eligible under `1d7e12d` collector | 505 | 1,049 | **1,554** |
| T6/T7 items in committed app bank | 0 | 0 | **0** |

The original mining commit’s **1,513** passing count is reproducible. The newer script admits **41 additional existing attempts** through corrected graph-version mapping; those are not newly reviewed questions. Its collector would retain 2,753 rows: 1,554 eligible and 1,199 held.

**Ranked findings**

1. **High — Reviewer approval does not establish a correct, uniquely defensible key.**

   Three clear examples survive collection:

   - [`age-of-innocence-t7-001-q3`](../src/content/mined/work/T7/age-of-innocence-t7-001.json) invents the premise that “staying eager” would be a grave mistake. The omitted preceding paragraph identifies the contemplated mistake as bringing Countess Olenska to a ball.
   - [`great-expectations-t7-006-r1-q1`](../src/content/mined/work/T7/great-expectations-t7-006.json) keys suspicion of himself while treating suspicion of “a near relation of his sister” as wrong. The passage explicitly identifies him as that near relation.
   - [`persuasion-t7-003-q2`](../src/content/mined/work/T7/persuasion-t7-003.json) extends Mary’s exclusion from later knowledge to **both** women. The reviewer notices the unsupported extension but approves it.

   **Fix:** quarantine these items; require reviewers to reject unsupported portions of the key and defensible alternatives, rather than accepting the “best available” imperfect answer. Recut defective passages before regenerating questions.

2. **High — Missing validation succeeds, and the passage-dependence gate is poorly calibrated.**

   In [llm.mjs](../scripts/mine/llm.mjs:493):

   - Any existing `noPassage` array skips further checks, including a partial array.
   - Missing model answers become an undefined choice with confidence zero.
   - Missing no-passage results explicitly pass.
   - Missing reviewer lure arrays become `[]` and pass.
   - Evidence validation requires only one overlapping sentence ID—not sufficient evidence or evidence from both sides of a pair.

   **Observed:** 60 question records lack reviewer lure assessments; **16 remain eligible**. An in-memory reproduction deleting both the no-passage result and lure assessments from `adventures-of-sherlock-holmes-t6-002-q1` still passes.

   Among eligible questions, the no-passage model selected the exact key **1,319/1,554 times—84.9%**. These survive mainly because reported confidence falls below 0.6. This does not prove each individual item defective, but it undermines the gate as evidence of passage dependence.

   **Fix:** validate complete schemas; reject missing assessments; use stable choice IDs; calibrate passage-free accuracy across independent attempts. Check evidence sufficiency and require evidence from both texts for paired questions.

3. **High — The content does not cover the SAT Reading and Writing construct.**

   Six of the graph’s 11 SAT types have **zero eligible T7 questions**. Textual evidence has only one, below the engine’s eight-item availability threshold. Most untagged T7 survivors are sentence paraphrases or other precursor skills.

   Free-choice generation excludes conventions, and neither the passages nor the saved questions supply quantitative displays or notes-based synthesis. The new forced-skill hints introduce further format drift: “Transitions” asks students to identify a relationship instead of choosing a transition, while “Rhetorical Synthesis” uses two excerpts instead of a notes-and-goal stimulus. See [llm.mjs](../scripts/mine/llm.mjs:306) and the [graph definitions](../src/graph/graph.ts:58).

   **Fix:** generate to an explicit SAT-type coverage plan with format-specific validators. For transition/conventions questions, conceal the original answer-bearing wording in the displayed stimulus. Build quantitative questions from genuine public-domain tables and synthesis questions from attributed source notes.

4. **High — All eight “SAT pairs” target the wrong graph node; several lack a shared claim.**

   Every entry in [pairs.json](../scripts/mine/pairs.json) targets `compare.across-genres@T7`, which has **no SAT tag**. The graph’s actual SAT node is `compare.cross-text@T7`.

   Only **two of 24** paired questions survive: `pair-darwin-islands-q2` and `pair-sentiments-independence-q3`. Both compare treatments or purposes; neither fills the Cross-Text Connections node. Twenty-two fail the no-passage gate.

   **Fix:** select excerpts around one explicit, contestable proposition; ask how one text qualifies, supports, or challenges the other. Change tags only after the question genuinely tests that operation.

5. **High — Passage cutting removes necessary context and admits editorial material.**

   Confirmed examples in [T6.json](../src/content/mined/T6.json) and [T7.json](../src/content/mined/T7.json):

   - `age-of-innocence-t7-001`: unresolved “that” causes the incorrect question above.
   - `age-of-innocence-t7-004`, `-013`, `-015`: missing referents for “that plan,” “this conclusion,” and “those two syllables.”
   - `autobiography-of-benjamin-franklin-t6-004`: editorial footnote prose, a standalone “Pennsylvania and Delaware,” and a sentence split inside “br. Holmes.”
   - `chemical-history-of-a-candle-t6-002`: dangling nested-footnote debris containing `[greek: gennao]`.
   - `origin-of-species-t7-001`: an orphan Whewell attribution followed by a **Bacon quotation**, presented under Darwin.
   - `on-liberty-t7-001`: Courtney’s introduction presented under Mill; `-002` is a translated Humboldt quotation.
   - `narrative-of-frederick-douglass-t6-001` and `-002`: Wendell Phillips’s letter presented under Douglass.
   - All 30 Federalist excerpts name Hamilton, although chapter labels identify **13 as Jay or Madison alone and three as joint/disputed attribution**.

   The [cleaner](../scripts/mine/mine.mjs:118) checks a limited opening-word pattern, strips footnote markers without reliably removing their bodies, and uses fragile heading heuristics.

   **Fix:** preserve source offsets and attribution spans; validate antecedents and quotation boundaries; treat introductions, epigraphs, letters, and notes as separately attributed material.

6. **Medium — New masking can defeat the no-passage check; paired output also lacks loader support.**

   The new [masking code](../scripts/mine/llm.mjs:402) changes answer strings before asking the checker, but [the gate](../scripts/mine/llm.mjs:560) compares the returned string with the **unmasked** key. Thus a correctly selected masked answer can escape rejection. None of the 24 existing pair keys changes under masking, so this is a demonstrated future failure path, not an observed failure in those keys.

   Additional problems:

   - IDs still expose names such as `pair-darwin-islands`.
   - When both texts share an author, masking assigns that author to Text A even in references to Text B.
   - `writerPrompt()` returns the pair prompt before applying forced skills, so forcing a cross-text skill does not override a pair’s configured across-genres node.
   - The collector emits pair passages as `texts`, but [the loader](../src/engine/items.ts:439) assumes `p.paragraphs.map(...)`. This is a **latent crash when the node becomes available**, not a current crash: the two pair items are below the eight-item threshold.

   **Fix:** use opaque question/choice IDs, retain a reversible mapping, validate forced targets, and implement a two-section passage loader with prefixed evidence IDs.

7. **Medium — T6 is not SAT-length content, and the subject mix is narrow.**

   The SAT uses 25–150-word passages or passage pairs, drawn from literature, history/social studies, humanities, and science. [College Board’s description](https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing)

   - **T6:** 271/271 exceed 150 words; actual range **200–562**, median 253.
   - **T7:** 415/416 fit 25–150 words; `declaration-of-independence-t7-002` has **269 words**, allowed by an explicit exception.
   - **100 T7 passages contain one sentence.** That is not inherently invalid, but many retain references to omitted material.
   - By source-book classification: **413 fiction passages (60.1%)**, 206 history/humanities/memoir, and **68 science/natural-history passages (9.9%)**. Science comes only from Faraday and Darwin; there are no quantitative displays.

   **Fix:** keep long T6 passages explicitly as bridge practice if intentional; create a separate SAT-format pool. Expand nonfiction and scientific argument/data coverage, and select complete reasoning units rather than satisfying length alone.

8. **Medium — Public-domain status is supported, but edition-level provenance is incomplete.**

   All **32 catalog records** identify the sources as public domain in the USA. I found no confirmed post-1929 source work or modern copyrighted translation. However, the manifest lacks structured publication dates, edition identifiers, translators, and source hashes.

   The missing attribution described above matters independently of copyright. Franklin’s editorial notes, Courtney’s introduction, and Humboldt’s translated epigraph must not inherit the main book’s author automatically.

   **Fix:** record the exact edition, publication basis, translator/editor, immutable source hash, and extraction offsets. Resolve the unspecified Frankenstein edition before treating its provenance as fully documented.

9. **Low — Residual answer tells and repeated attempts inflate apparent variety.**

   Runtime answer positions are reasonably balanced: **A 374, B 402, C 407, D 371**. I found no material position bias.

   The key is uniquely longest in **518/1,554 items (33.3%)**, but uniquely shortest in only **71 (4.6%)**. Strong length tells were caught in 180 attempts; subtler specificity tells survive. Archived questions also retain near-duplicates: `federalist-papers-t7-006-q2` and `-r1-q2` ask essentially the same objection-function question.

   **Fix:** compare all choices for length and specificity; deduplicate by passage, skill, and tested proposition before counting availability.

**Public-domain source inventory**

Each linked catalog record identifies the work as public domain in the USA. Dates below distinguish the original work from relevant source editions; they are not ebook upload dates. An exact US-imprint chain is not recorded in the repository for every entry.

| Band | Source | Relevant publication/edition | Passages |
|---|---|---|---:|
| T6 | [Adventures of Sherlock Holmes](https://www.gutenberg.org/ebooks/1661) | 1892 | 25 |
| T6 | [Autobiography of Benjamin Franklin](https://www.gutenberg.org/ebooks/20203) | English publication 1793; Pine edition 1916, reprinted 1922 | 10 |
| T6 | [The Call of the Wild](https://www.gutenberg.org/ebooks/215) | 1903 | 25 |
| T6 | [Chemical History of a Candle](https://www.gutenberg.org/ebooks/14474) | 1861; source Crookes edition 1908 | 13 |
| T6 | [A Christmas Carol](https://www.gutenberg.org/ebooks/46) | 1843 | 11 |
| T6 | [Frankenstein](https://www.gutenberg.org/ebooks/84) | 1818/1831; exact source edition needs pinning | 25 |
| T6 | [Jekyll and Hyde](https://www.gutenberg.org/ebooks/43) | 1886 | 12 |
| T6 | [Narrative of Frederick Douglass](https://www.gutenberg.org/ebooks/23) | 1845; includes Phillips’s letter | 25 |
| T6 | [The Red Badge of Courage](https://www.gutenberg.org/ebooks/73) | 1895 | 25 |
| T6 | [The Time Machine](https://www.gutenberg.org/ebooks/35) | 1895 | 25 |
| T6 | [Up from Slavery](https://www.gutenberg.org/ebooks/2376) | 1901 | 25 |
| T6 | [Voyage of the Beagle](https://www.gutenberg.org/ebooks/944) | 1839; revised 1845 text | 25 |
| T6 | [The War of the Worlds](https://www.gutenberg.org/ebooks/36) | 1898 | 25 |
| T7 | [The Age of Innocence](https://www.gutenberg.org/ebooks/541) | 1920 | 30 |
| T7 | [Civil Disobedience](https://www.gutenberg.org/ebooks/71) | 1849 | 12 |
| T7 | [Declaration of Independence](https://www.gutenberg.org/ebooks/1) | 1776 | 3 |
| T7 | [Declaration of Sentiments source volume](https://www.gutenberg.org/ebooks/28020) | 1848 document; *History of Woman Suffrage*, vol. I, 1881 | 12 |
| T7 | [Emerson, Essays: First Series](https://www.gutenberg.org/ebooks/2944) | 1841 | 30 |
| T7 | [Emma](https://www.gutenberg.org/ebooks/158) | 1815/1816 | 30 |
| T7 | [The Federalist Papers](https://www.gutenberg.org/ebooks/1404) | 1787–1788; multiple authors | 30 |
| T7 | [Gettysburg Address](https://www.gutenberg.org/ebooks/4) | 1863 | 1 |
| T7 | [Great Expectations](https://www.gutenberg.org/ebooks/1400) | 1860–1861; source 1867 edition | 30 |
| T7 | [Jacob’s Room](https://www.gutenberg.org/ebooks/5670) | 1922; US edition 1923 | 30 |
| T7 | [Lincoln’s Second Inaugural](https://www.gutenberg.org/ebooks/8) | 1865 | 3 |
| T7 | [Middlemarch](https://www.gutenberg.org/ebooks/145) | 1871–1872 | 30 |
| T7 | [On Liberty](https://www.gutenberg.org/ebooks/34901) | 1859; Courtney introduction 1901 | 15 |
| T7 | [Origin of Species](https://www.gutenberg.org/ebooks/1228) | 1859 first-edition text | 30 |
| T7 | [Persuasion](https://www.gutenberg.org/ebooks/105) | 1817/1818 | 30 |
| T7 | [Pride and Prejudice](https://www.gutenberg.org/ebooks/1342) | 1813; illustrated source edition 1894 | 30 |
| T7 | [The Scarlet Letter](https://www.gutenberg.org/ebooks/25344) | 1850; source edition 1878 | 30 |
| T7 | [US Constitution](https://www.gutenberg.org/ebooks/5) | 1787 original text | 14 |
| T7 | [Walden and Civil Disobedience](https://www.gutenberg.org/ebooks/205) | 1854 / 1849 | 26 |

Additional embedded material remains pre-1930: Phillips’s 1845 letter; Pine’s 1916 editorial material; Courtney’s 1901 introduction; Humboldt’s epigraph in Coulthard’s **1854 translation**; and Bacon’s 1605 quotation. The [On Liberty source](https://www.gutenberg.org/files/34901/34901-h/34901-h.htm) and [Coulthard edition](https://oll.libertyfund.org/titles/coulthard-the-sphere-and-duties-of-government-1792-1854) support the introduction/translation distinction.

All 687 passage strings matched their cleaned corpus source. That supports extraction fidelity, but does not cure bad boundaries, editorial contamination, or attribution.

**Paired-text assessment**

| Pair ID | Does it support genuine cross-text reasoning? | Required correction |
|---|---|---|
| `sentiments-independence` | **Yes**, on equal rights and resistance to tyranny. Current trimming removes the parallel wording described in the configuration note. | Select corresponding claims. Avoid manufacturing a contrast between “facts” and “self-evident truths” that both full documents use. |
| `thoreau-mill-authority` | **Limited.** Thoreau states a refusal; Mill’s excerpt merely announces the subject of his essay. | Replace Mill’s scope statement with an actual claim about legitimate coercion. |
| `thoreau-mill-individual` | **Yes, conditionally.** Mill’s harm criterion can qualify Thoreau’s tax refusal. | Ask about the condition; do not assume that the excerpt establishes actual harm. |
| `douglass-lincoln-slavery` | **Weak as selected.** Shared subject, but valuation of enslaved people and slavery’s role in war are different claims. | Find a common proposition. Do not infer that Douglass would condemn Lincoln’s wording merely because it mentions property. |
| `emerson-thoreau-selftrust` | **Yes.** Both support following an internal purpose despite external pressures. | Anchor the response in excerpt-specific reasoning and use the cross-text node. |
| `darwin-islands` | **Weak.** Tortoise size/habitat and insect-wing selection share “island animals,” not one proposition. | Pair observations and explanations of the same phenomenon. |
| `federalist-constitution-revenue` | **Unsupported response inference.** Support for federal revenue power does not establish support for House origination of bills. | Pair the argument with the Constitution’s taxing-power provision, or find an argument specifically about origination. |
| `federalist-constitution-assembly` | **Yes.** Both support regular annual assembly. | Use the reason/requirement relationship for a specific author-response question. |

**SAT coverage**

These are eligible **graph-tagged candidates**, not independently certified SAT-quality counts. The committed bank contains none of this T6/T7 output.

| SAT question type | Eligible T7 items | Assessment |
|---|---:|---|
| Central Ideas and Details | 324 | Substantial quantity; quality varies |
| Command of Evidence: Textual | 1 | Insufficient; below availability threshold |
| Command of Evidence: Quantitative | 0 | Empty |
| Inferences | 144 | Includes near-literal retrieval |
| Words in Context | 131 | Predominantly meaning/sense questions |
| Text Structure and Purpose | 34 | Some questions lack surrounding context |
| Cross-Text Connections | 0 | All pairs use the non-SAT across-genres node |
| Rhetorical Synthesis | 0 | Empty |
| Transitions | 0 | Two attempted items rejected; display leaks original wording |
| Boundaries | 0 | Empty |
| Form, Structure, and Sense | 0 | Empty |

Another **415 eligible T7 questions have no SAT tag**.

**Defective-question table**

`Eligible` means the current collector would admit the item—not that it is shipped. `Held` means existing gates already exclude it. Item IDs resolve to `src/content/mined/work/<band>/<passage-id>.json`; `r1` denotes an archived attempt.

| Severity / status | Item ID | Evidence and fix |
|---|---|---|
| **High / Eligible** | `age-of-innocence-t7-001-q3` | Invented “staying eager” premise; missing antecedent refers to bringing Olenska to the ball. Recut and regenerate. |
| **High / Eligible** | `great-expectations-t7-006-r1-q1` | Key “himself” and lure “a near relation of his sister” both describe the narrator. Replace the overlapping lure. |
| **High / Eligible** | `persuasion-t7-003-q2` | Key asserts both women were later kept ignorant; the clause supports Mary. Correct its scope. |
| **Medium / Eligible** | `declaration-of-sentiments-t7-004-r1-q3` | Both supremacy of natural law and conflict with natural law can answer the broad “reason” stem. Specify the concluding justification or replace the competing quotation. |
| **Medium / Eligible** | `voyage-of-the-beagle-t6-020-r1-q1` | Body-size lure also has textual support for old males. Narrow the stem to the expressly named readily distinguishing feature, or replace the lure. |
| **Medium / Eligible** | `middlemarch-t7-010-q1` | “Returning visitors” invents whose absence ended. Use “people seeing him again after time apart.” |
| **Medium / Eligible** | `age-of-innocence-t7-010-q3` | “Especially in the winter” adds an unsupported seasonal comparison. Remove it. |
| **Medium / Eligible** | `jacob-s-room-t7-007-q2` | Paraphrase replaces “insolent” with “young” and adds “dull.” Preserve the original characterization and qualification. |
| **Medium / Eligible** | `age-of-innocence-t7-001-q1`; `call-of-the-wild-t6-020-r1-q2`; `autobiography-of-benjamin-franklin-t6-003-r1-q2`; `red-badge-of-courage-t6-018-q3` | Inference tags reward direct or near-direct paraphrases. Retag as details or require a conclusion beyond the stated proposition. |
| **Medium / Eligible** | `age-of-innocence-t7-001-q2` | Familiar idiom definition is tagged word-choice/tone; literal-object distractor is weak. Test a context-dependent effect or retag and rebuild choices. |
| **Medium / Eligible** | `up-from-slavery-t6-021-r1-q3` | “Gospel of the toothbrush” is paired with implausibly literal alternatives; reviewer lure assessments are missing. Replace lures and rerun complete review. |
| **Medium / Eligible** | `great-expectations-t7-010-q3` | Key alone explains a relationship to the rest of the passage and is more specific; reviewer flags the tell but passes it. Make alternatives parallel relational explanations. |
| **Medium / Eligible** | `pair-sentiments-independence-q3` | Cropping produces a misleading facts-versus-self-evidence contrast. Restrict wording explicitly to the excerpts or select aligned passages. |
| **Medium / Eligible** | `pair-darwin-islands-q2` | Valid purpose comparison, but it does not supply the intended SAT author-response task. Keep as across-genres practice or replace the pair. |
| **High / Held** | `adventures-of-sherlock-holmes-t6-004-r1-q1` | Turning a stone does not show men ascending; the hauling-from-the-hole lure does. Correct the key or replace the quotations. |
| **High / Held** | `red-badge-of-courage-t6-009-r1-q3` | Passage entertains both admiration of soldiers’ calm and doubt that they understand danger. Narrow the question. |
| **High / Held** | `red-badge-of-courage-t6-010-r1-q3` | Five choices; keyed answer duplicated as a lure. Rebuild exactly four distinct choices. |
| **High / Held** | `up-from-slavery-t6-023-q2` | Headlines and crowds arriving from across the country both support public attention. Ask specifically about press coverage or replace the crowd quotation. |
| **Medium / Held** | `war-of-the-worlds-t6-024-q2` | Historical “no question that” usage invites the opposite modern reading and supports a lure. Target an unambiguous sentence. |
| **Medium / Held** | `emerson-essays-first-series-t7-029-q3` | “Virtue” as worth/effectiveness overlaps “goodness.” Use an efficacy key and distinct wrong senses. |
| **High / Held** | `on-liberty-t7-006-q2` | Main-idea lure captures the distinction developed across much of the passage. Broaden the key or replace that competitor. |
| **High / Held** | `persuasion-t7-002-r1-q2` | Furniture-preservation and house-care quotations both support the belief in the stem. Narrow the claim. |
| **High / Held** | `persuasion-t7-019-q3` | “Troubles dimmed her spirits” and expecting her to be “gloomier” are substantively overlapping answers. Replace one. |
| **Medium / Held** | `persuasion-t7-024-q3` | “Spent” and “absorbed” both fit minutes consumed. Replace the synonymous lure. |
| **Medium / Held** | `scarlet-letter-t7-020-q1` | “Produced” and “quickened” both plausibly render vivacity “excited” by motion. Use a non-overlapping sense. |
| **Medium / Held** | `walden-t7-023-q3` | “Before the next summer” has two possible temporal reference points. Specify “before the first midsummer.” |
| **Medium / Held** | `origin-of-species-t7-002-q2`; `walden-t7-003-q2` | Transition blanks coexist with the unblanked original passage, exposing “however.” Render only the masked stimulus; make the no-passage check task-aware. |
| **High / Held** | `pair-federalist-constitution-revenue-q2` | Federal taxing authority does not imply approval of House origination. Replace the source pairing or ask a supported comparison. |

Across all attempts, stored gates flag **1,812 passage-dependence failures, 299 lure failures, 258 giveaway failures, 17 skill mismatches, and 11 non-unique-answer failures**; categories overlap. Four blind-answer disagreements include two formatting false positives—`call-of-the-wild-t6-001-q2` and `voyage-of-the-beagle-t6-015-q1`—where the reviewer supplied a synonymous answer rather than the exact choice string. These should use stable choice IDs, not be counted as two additional wrong keys.

