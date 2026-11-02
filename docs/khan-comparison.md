# Khan Academy reading, K to SAT: what to adopt

Research date: 2026-11-01. Four headless Codex agents (gpt-6-astra, live web search) covered Khan Academy Kids and K-2 reading, the grade 2-9 Reading & Vocabulary courses plus grammar, and Official Digital SAT Prep R&W; a fourth summarised this repo at 5c80303. Claims about Khan come from its help center, course pages, blog, and College Board documents; where Khan doesn't publish a rule, it is marked unverified.

## Short version

Khan is a well-organised *course*, not an adaptive *engine*. Its strengths are content design: themed text sets with explicit vocabulary, poetry and drama from grade 2, long-passage practice beside short skill drills, three difficulty tiers per SAT skill, and timed simulation (in Bluebook). Its mastery machinery is weaker than ours. A skill is "Proficient" after one perfect exercise (one miss can be erased by a bonus question), "Mastered" after getting it right on a mixed unit test, and there is **no spaced review for ELA** (Mastery Challenges are math-only). No prerequisite graph or adaptive path is published for reading. So adopt from its content and test design, and keep our engine.

## How Khan works (condensed)

| Area | Khan | Us |
|---|---|---|
| Taxonomy | Common Core skill families per grade; SAT: 4 domains, 11 types | 13 strands, 245 skill × band nodes, T7 covers all 11 SAT types |
| Sequencing | Thematic units (G2: Fairy Tales Retold, The Moon, Rural/Suburban/Urban; G3: Pets, Homes, Extreme Environments). G4-9 regrouped in 2026 into key ideas / craft / integration, vocabulary first. Recommended order only, nothing gated | Explicit weighted prerequisites, gates, placement probe |
| Mastery | Attempted <70%, Familiar 70-99%, Proficient 100% on one exercise, Mastered by passing the skill on a unit test or course challenge. Misses on tests drop a level. Course % = Proficient+Mastered ÷ skills | 5 right on 2 passages + ≥75% of last 10; foundations ≥90%; confirmed by spaced reviews; lapses send back |
| Review | Mixed unit tests and course challenges; vocabulary recurs across a unit's passages. No ELA spaced repetition | SRS with embedded-prerequisite credit |
| Passages | Commissioned and in-house texts, licensed excerpts, classics, poetry, drama. G2 samples ~360-600 words at 500-560L; G3 sample 400 words at 760L with tables. G4+ adds long-passage units (13+ paragraphs) | Public-domain mined text first; AI as fallback |
| Questions | Single-select, **multiple-select ("choose two")**, choose-the-quote evidence, vocabulary in context, grammar revision | Four-choice single-select only |
| Scaffolding | Hints, rationales, worked-example articles/videos, Khan Kids narration with word highlighting, Khanmigo chat (off during tests) | Tip cards, retry hints with evidence highlighting, explanations; no read-aloud |
| SAT | Foundations / Medium / Advanced per skill, a 2026 "Challenge" unit of hardest items with close choices, a Get Ready bridge course for grades 9-10. Timed adaptive modules live in Bluebook (2 × 32 min, 27 questions each) | One T7 band; "on-the-clock" items not timed |

**On the grade 2 to 3 gap.** Khan's own G2 course already asks for inference, character feelings, and comparing two stories. What grade 3 adds is opinion pieces to compare (dogs vs cats), authors' reasons and evidence, figurative language, and informational text with headings and tables, plus denser vocabulary. Passage length barely changes in Khan's samples (360-600 words both years); the Lexile does (560L to 760L). Common Core describes the shift as the same 2-3 complexity band, read with support in grade 2 and independently in grade 3. That supports splitting our T2 to T3 jump by *kind* of demand rather than adding length (our median goes 73 to 167 words).

## Adopt

1. **Raise one demand at a time across T2 to T3.** Khan's evidence is that grade 3 adds new text types (opinion pairs, headings, tables) and harder vocabulary, not length. Put G3-style demands (two short opinion texts, a passage with a heading or a small table, a figurative phrase) at T2 length first, and only then lengthen. This fits "passage as a set of skill challenges": each new kind of demand becomes its own challenge on a passage she can already read. Highest value for the original MobyMax problem.

2. **Multiple-select "choose two" questions from T2 up.** Khan uses them from grade 2 (two things two stories share). Guessing a pair right is about 1 in 6 instead of 1 in 4, which also blunts the fast-guessing problem from the adversarial review, and SAT-style close reading benefits. Score as correct only when both are right.

3. **Themed passage runs with recurring vocabulary.** Khan's units group 4-6 texts on one topic and teach 6-8 words (advantage, companion, loyal...) that recur across them. Knowledge and vocabulary carry comprehension at the G2-G3 border. Tag mined passages by topic and, when the scheduler picks new work, prefer a passage on the topic she's in for a few sessions. Gutenberg has deep topic sets (animals, weather, the sea, explorers). This changes passage choice, not mastery rules. Implementation: [topic tags, recurring words, run rules and simulation results](themed-runs.md).

4. **Poetry and drama from T2.** Khan has both in grade 2; our audit lists poetry/drama structure as missing. Public-domain children's verse (Stevenson, Rossetti, Lear, Field) and short plays are plentiful, so this serves "real PD text first" directly.

   Implemented in `astra-poetry`: `structure.poem-parts` and `structure.drama-parts` at T2–T5, gated by literal understanding at each band. The hand-reviewed literature bank has 42 poem questions on 20 passages and 40 play questions on 20 passages. Verse retains lines and stanzas (including sung verse in plays); plays distinguish speaker labels and directions. Each selection and any presentation edits are credited in `SOURCES.md`.

5. **Word-part nodes (affixes, then roots) at T1 to T4.** Khan teaches affixes in G2 and word parts in G3; our audit flags morphology as missing. These are good foundational, blocking skills for vocabulary in context and are cheap to item.

   Implemented in `astra-poetry`: the stable `words.word-parts` IDs now explicitly cover affixes at T1–T4 (40 new questions on 20 passages); `words.roots` starts at T3 and runs through T4 (24 questions on 12 passages), with affixes as a prerequisite. Affixes remain an ordinary skill, without an 85% foundational gate: only roots and possessives directly embed them, and general context-clue questions need not use morphology. No published IDs were renamed, so the node map needs no migration. The mining overrides and collect gates are unchanged.

6. **SAT difficulty tiers inside T7, with the hardest tier required.** Khan splits each SAT skill into Foundations, Medium, Advanced and added a hardest-items Challenge unit with closely matched choices. Since "SAT ready" means a perfect score for every reader, tag T7 items by tier (how close the best lure is) and require the hard tier before a T7 node counts as confirmed.

Implementation of items 6–7: [T7 tiers, confirmation rules, timed module and per-skill counts](t7-tiers.md).

7. **A real timed module as the final SAT gate.** Khan leaves timing to Bluebook: 27 questions in 32 minutes, with module 2 adapting to module 1. Make "on-the-clock" actually timed and add a full timed module (mixed types, real time limit) as the last check for SAT ready. Use timed results only as review evidence, never to slow acquisition.

8. **Long-read sets beside short items from T3 up.** Khan pairs focused skill drills with long-passage practice (G4 has 13-paragraph stories). We already treat a passage as a set of challenges; add a stamina dimension so that at T3-T5 she sometimes gets a long passage with 5-8 questions across skills, not only short excerpts.

9. **A worked example the first time a skill opens.** Khan's guided practice models a solved item before independent attempts. Show one solved item (question, the highlighted evidence, why the answer works) before the first question on a new node. We already have explanations and evidence spans, so this needs no new content.

10. **A band challenge for strong readers (optional).** Khan's course challenge samples the whole course and can promote many skills at once. We have a literal-only placement probe. A mixed check sampling the next band's open skills could pass skills straight to "reviewing" when she gets them right, which still counts as demonstrated mastery and saves strong readers from slow climbs. Lower priority than 1-9.

## Skip

- **Khan's mastery rules.** One perfect exercise (with a bonus erasing a miss) is less evidence than our 5-right-on-2-passages rule, and a single test pass as "Mastered" has no spacing. Ours fits "progression by demonstrated mastery" better.
- **Erase-a-miss bonus questions.** Our rule that only first tries count is stricter and honest; keep it.
- **Course mastery percentage.** Counting skills at Proficient or above rewards breadth over retention. Our map already shows status per node.
- **Thematic units as the course structure.** Use themes to choose passages (Adopt 3), not to order skills; Khan's G4-9 courses themselves moved away from it in 2026, and our graph orders skills better.
- **Khanmigo-style open chat.** Khan switches it off during tests, it can't be scored as evidence, and it costs model calls for a 6-year-old who mostly needs reading time.
- **Full read-aloud of passages.** Khan Kids narrates whole books, but listening isn't reading evidence, and reading the passage aloud would undercut what we measure. At most, add tap-to-hear for a single word or for the question stem at T0-T1, with answers on supported items not counted toward mastery.
- **Phonics curriculum.** Khan Kids does phonics well, but decoding is out of scope for a comprehension app; the word-part nodes (Adopt 5) cover the morphology that matters at G2-G3.
- **Khan's commissioned passages.** They're copyrighted, and our sample of the G2 Moon passage had a factual error (phases blamed on Earth's shadow). Our public-domain-first rule stands.

## Notes on evidence

- The help center doesn't publish Khan Kids' level-up algorithm or a mastery-enabled status for the G2-G3 courses; only G4-10 are stated as mastery-enabled.
- The only randomized evidence found is for Khan Kids' emergent literacy in 4-5-year-olds, nothing on G2-3 comprehension. College Board's 2020 study of the older SAT product was observational (about 21-39 points for 6+ hours) and says nothing about reaching 800.
- Khan's passage lengths above are from a few samples, not course averages.
