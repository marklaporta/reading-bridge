# Reading Bridge

A scaffolded reading comprehension app for the jump from AlphaPhonics (end of grade 2) to MobyMax grade 3 reading. It starts with one sentence ("Jill was happy." How did Jill feel?) and adds one difficulty at a time, through both stories and nonfiction, up to the grade 3 reading standards that MobyMax's Reading Skills Literature and Informational modules break into small skills (Common Core RL.3 and RI.3).

This is an example app to share with Alpha School, not a production service. Every source text is listed, with links, in [SOURCES.md](SOURCES.md). It runs locally, has one learner profile, and reports to a **mock** TimeBack that shows exactly what a real integration would send.

## Run it

Needs Node 20 or newer.

```
npm install
npm run dev
```

The app opens at http://localhost:5173.

```
npm test          # content, engine, simulations and XP rules
npm run typecheck
```

## What's in this prototype

- **No lessons and no menu.** She picks how long to read (5, 10, 15, 20 or 25 minutes; 15 the first time, then her last choice) and presses Start. The engine picks every passage and question.
- **An adaptive engine** over a skill graph: what she reads next depends on what she can do now (see [How questions are chosen](#how-questions-are-chosen)).
- **Split screen:** the passage on the left, one question at a time on the right, a ring that fills with focused time, and a running XP counter that ticks up after each right answer.
- **Always 4 choices**, except "The story said it / We figured it out", which is the question itself.
- **Feedback that teaches looking back:** a wrong answer highlights the sentence that holds the answer, with a hint that names the mistake, and she tries again. Only the first answer counts.
- **A tip card** the first time she meets a skill (and again if she is struggling with it).
- **"I'm done for now"** in the top corner: one question ("Stop reading for today?") and she goes to the summary for the time she read. Skill progress is always kept.
- **Summary:** confetti for finishing the time she chose (a smaller burst for stopping early), XP with how it was earned, accuracy against the 80% line, the skills she started, learned, confirmed and went back to strengthen, her reading level before and after, and how many skills are due for a check tomorrow.
- **My skill map:** every skill from one sentence to SAT texts as a tech tree. It only shows; it never lets her pick what to practise.
- **Nothing is lost.** Everything is saved after every answer. If she comes back to the tab within 30 minutes, the session carries on at the same question; otherwise it is finished for her and reported, and the home screen says "Last time you read N minutes and earned X XP".
- **Several readers on one computer** ([src/engine/profiles.ts](src/engine/profiles.ts)), for home use: a "Who's reading?" picker with big name-and-picture cards, and a chip in the top-right corner to switch reader, add one (with an optional grade as a starting hint, which seeds the model one level below that grade), rename, or delete one behind a typed confirmation. No passwords. Each reader's progress, session and XP are stored under their own key, and TimeBack events carry the reader as the actor. Switching mid-session ends that session like "I'm done for now". This is kept in one module so a TimeBack sign-in could replace it.
- **Old progress carries over:** lessons she passed in the old ladder become skills she has learned, due for a first check, so she doesn't start again from one sentence.

### Screens

| | |
| --- | --- |
| ![Home](docs/adaptive-home.jpg) | ![A question](docs/adaptive-question.jpg) |
| ![Summary](docs/adaptive-summary.jpg) | ![Skill map](docs/adaptive-skill-map.jpg) |
| ![Skill map, one skill open](docs/adaptive-skill-map-node.jpg) | ![Who's reading?](docs/profiles-whos-reading.jpg) |

### XP ([src/engine/xp.ts](src/engine/xp.ts), [src/engine/expected-time.ts](src/engine/expected-time.ts))

XP is paid per question from the time an average student at the question's grade would take: reading the passage (counted once per passage; later questions on it get 15% for looking back), reading the question and choices, and deciding (2.5 seconds a choice, more for inferred answers, two texts and high-school analysis). Reading rates are 50th-percentile silent reading rates by grade (sources in the code). XP for a question is its expected minutes, for a right first answer only, so a focused, accurate reader earns more than one XP a minute.

- A rapid guess is an answer faster than anyone could read what it needed: the words on screen (the passage too, on its first question) at 400 words a minute, plus a second, and never under 1.5 seconds. It earns no XP, and 3 of them zero the session.
- A session pays at most 4 XP per focused minute.
- The whole session pays nothing under 80% right the first time.
- A session with no misses gets a 10% bonus (at least 1).
- An average-pace reader at 85% earns about 13 XP in 15 minutes; one working three times as fast, about 40.

### Texts

Every source, with links to the exact public-domain editions, is in [SOURCES.md](SOURCES.md).

- 17 Aesop fables from *The Aesop for Children* (1919, public domain): 7 in the book's own words (light edits listed with each) and 10 retold by Claude where the 1919 wording is too hard: [src/content/fables.ts](src/content/fables.ts).
- 10 fact passages about North American animals, with facts from Thornton W. Burgess, *The Burgess Animal Book for Children* (1920, public domain, Project Gutenberg #2441), in grade 2 to 3 wording. Each has a heading, a picture (an emoji stands in for a photo) with a caption, a bold word and one opinion sentence: [src/content/nonfiction.ts](src/content/nonfiction.ts).
- 8 pairs to compare (4 fables that teach the same lesson, 4 animal pairs): [src/content/pairs.ts](src/content/pairs.ts).
- Idioms and point-of-view scenes, built from templates like levels 1 to 5: [src/content/phrases.ts](src/content/phrases.ts).
- Longer reading: 5 lessons from *McGuffey's Second and Third Eclectic Readers* (1879, public domain) in their own words with light edits, plus 3 stories retold from James Baldwin, *Fifty Famous Stories Retold* (1896) and 3 bird articles with facts from *The Burgess Bird Book for Children* (1919): [src/content/longtexts.ts](src/content/longtexts.ts).
- Real texts come first. A text in its author's own words is used only if it passes a grade-level gate on that wording (Flesch-Kincaid 4.5 or under, no sentence over 18 words, no archaic words, and Sonnet's grade-fit check) with no more than light edits. The passage pane scrolls, shows paragraph numbers when questions name a paragraph, and scrolls to the highlighted sentence after a miss.

## How questions are chosen

**Skill graph** ([src/graph/graph.ts](src/graph/graph.ts)). 114 skills: 10 strands (the Common Core reading anchors: details, figuring things out, the big idea, people and events, word meanings, how texts are built, who is telling, pictures and charts, reasons and evidence, comparing texts) at 8 text levels (T0 one sentence, T1 two to five sentences, T2 short fables and fact passages, T3 a few paragraphs, then grades 4 to 5, 6 to 8, 9 to 10 and SAT). Each strand's steps follow the grade progression (for example: retell, then the lesson of a story, then main idea, summary and theme). Each skill lists what it needs first; the same skill on an easier text always counts in full. 34 skills (T0 to T3) have questions today; the rest are on the map as "coming later" and are never scheduled.

**Every question is tagged with all the skills it uses** ([src/engine/items.ts](src/engine/items.ts)): one target, plus components with a weight between 0 and 1. Tags come from the item itself: evidence across paragraphs adds "details across paragraphs", an answer that has to be worked out adds "figure it out", a choice that is only what someone said adds "said or true", and so on. Each question also gets a difficulty from its features (text level, close wrong answers, how far apart the evidence is, stated or inferred, length).

**Learner model** ([src/engine/model.ts](src/engine/model.ts)). For each skill, an ability estimate and how sure we are of it. The skills in a question build on each other, so the chance of a right answer is

`P = g + (1 - g) * product over tagged skills of sigma(ability - difficulty) ^ weight`

with g = 1/4 (1/2 for two-choice questions). After each answer every tagged skill is updated, more when we know little about it, so a strong reader climbs fast (in simulation, a strong reader reaches grade 3 texts in about 12 questions). On a miss, blame is split by weight times the chance that skill was the cause, so the weakest tagged skill takes most of it. Rapid guesses count for nothing; very slow right answers count a bit less. A skill never practised starts from the skills it builds on.

**Reviews** ([src/engine/srs.ts](src/engine/srs.ts)). A skill is learned when she is predicted to get 90% on a typical question and has 3 right answers on 2 passages (counting questions where it is the target or a component weighing at least 0.5). Checks come after about a day, then about 2.3 times further apart each time, adjusted for how fast she learns that skill and for early or late checks. Passing a check about a day later and another about a week later confirms the skill. A miss brings the next check closer; two in a row send the skill back to learning. Lighter components count a little toward a check, except for skills she learns slowly.

**Going back to strengthen** ([src/engine/remediation.ts](src/engine/remediation.ts)). If she misses 3 of her last 5 on a skill (or 2 in a row that she was expected to get), the engine adds up which tagged skills took the blame. A component with 40% or more of it is practised on its own, on easier questions, until it is learned again; then the original skill comes back a few questions later. If nothing stands out, she gets easier questions on the skill itself and its tip again. This goes up to 3 levels deep without going round in circles. If a skill keeps failing after its components were fixed, its questions are logged as possibly mis-tagged.

**Choosing the next passage** ([src/engine/scheduler.ts](src/engine/scheduler.ts)). Candidates are skills to strengthen, overdue checks, skills she is learning and skills she is ready to start. New work aims for a predicted 80% (a little lower while a skill is still uncertain, so placement is quick), checks for 90%. When a session's accuracy heads under 84%, questions get easier, so sessions land around 83 to 88% (in simulation: 85% on average). A passage carries 2 or 3 questions on different skills when it can, items that cover several due checks at once are preferred, the same strand doesn't run three times in a row, new work never moves more than one text level at a time, and no question repeats within 30 days. Choice is by learning value only: long passages earn more XP but are not favoured for it.

**Sessions** ([src/engine/session.ts](src/engine/session.ts), [src/engine/store.ts](src/engine/store.ts)). The whole state is one versioned localStorage key, written atomically (temp copy, then the key), so a crash mid-write can't corrupt it.

## Mock TimeBack

[src/timeback/adapter.ts](src/timeback/adapter.ts) is the interface the app talks to, and [src/timeback/mock.ts](src/timeback/mock.ts) is the mock behind it. The mock produces:

- **`TimeSpentEvent`** every 15 seconds, with active and inactive seconds. Time counts as inactive after 60 seconds without input, or while the tab is hidden.
- **`ActivityEvent` (Completed)** once per session, with `xpEarned`, `totalQuestions`, `correctQuestions`, `masteredUnits` (skills newly confirmed this session), `expectedXp` (expected minutes of the questions served) and a fresh `runId`.

Every session is the same activity, `reading-practice`, with a readable name like "Reading practice, 15 min: key details, main idea". A session is reported once (by `runId`), and never with no answers. [INTEGRATION.md](INTEGRATION.md) says when each event is sent.

To see the events, click **TimeBack (mock)** in the bottom-right corner. The same panel shows what the engine plans (the current passage's questions, their skill tags and predicted chances), every skill's state, ability and next check, remediation episodes with their blame tables and any suspected mis-tagging, and tools: a 1-minute session, Copy graph as Mermaid, and Reset progress. While `npm run dev` runs, events are also appended to `logs/timeback-events.jsonl`.

The event shapes come from TimeBack's public docs (docs.timeback.com, beta) and a parent's view of the TimeBack pages. Check the field names against the TimeBack SDK before wiring in a real client.

## Variants

```
npm run variants                          # 2 versions of each text never tried
npm run variants -- --only canada-geese   # just the named texts
```

Variants are a fallback. Each lesson walks its texts in a fixed order (the author's own words first, then retellings), and a retry carries on where the last attempt stopped, so most lessons get new texts on a retry without any variants. Variants are kept only where a lesson has too few texts: the short fact passages (12 variants) and the full-length Canada geese article. Within a text, retries rotate through its versions in order (the original, then variant 1, then variant 2). The script skips any text already in the review log, so it never tops up dropped variants, and `--only <id>` limits it to named texts. Fact-passage variants are about a different real animal and also get a factual-accuracy check.

[scripts/make-variants.mjs](scripts/make-variants.mjs) runs `claude -p` on your Claude subscription (no API key). Haiku writes each variant; it is kept only if it passes a structure check, a grade 2 to 3 readability check, and a Sonnet review with a blind answer check. Kept variants go to `src/content/variants.json` and every attempt is logged in `src/content/variants-review.json`.

## Checking new content

```
npm run review      # blind review of the hand-written content
```

[scripts/review-content.mjs](scripts/review-content.mjs) checks reading level in code, then has Sonnet answer every new question from the text alone (and check the facts in nonfiction). Each must match the key. Results go to `src/content/content-review.json`. `npm run review -- --only fact:beaver` re-runs one unit.

## Not built yet

- Questions above grade 3 (T4 to T7): the skills are on the map, and real texts for them are collected in `corpus/` (see [corpus/README.md](corpus/README.md)), but no questions are written yet.
- Few T3 passages: some grade 3 skills have only 2 to 4 questions, so checks on them run out of fresh questions quickly.
- Real TimeBack: the mock logs what a real adapter would send, including the `sendBeacon` path on page hide.

The full design is in the project design doc.

## License

The code is MIT licensed: see [LICENSE](LICENSE). The reading texts keep their own status: public domain, or the license listed for each source in [SOURCES.md](SOURCES.md). The MIT license does not cover them, and any CC BY or CC BY-SA text must keep its attribution (and, for CC BY-SA, its share-alike terms).
