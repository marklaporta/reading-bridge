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
npm test          # content generator and XP rules
npm run typecheck
```

## What's in this prototype

- **17 levels, 30 lessons.** Every question has 4 choices, except "The story said it / We figured it out", which is the question itself. Each lesson adds one new demand. Close wrong answers (like happy and proud) only get their own step where the answer has to be worked out; where it is a word match, they are mixed in at random. Nonfiction (N) is interleaved with the stories where the difficulty matches.

  | Step | Id | New demand | Grade 3 standard |
  | --- | --- | --- | --- |
  | 1a | L01a | Find the feeling the sentence states | RL.3.1 |
  | 2a | L02a | The story uses a synonym ("glad" means happy) | RL.3.1, L.3.5 |
  | 3a | L03a | Two people, each with their own feeling: check who is asked about | RL.3.3 |
  | 4a | L04b | Said vs true: "Jill said Jack was happy" doesn't tell us how Jack felt | RL.3.1, RL.3.6 |
  | 4b | L04c | A third person in the story | RL.3.1, RL.3.6 |
  | 5a | L05a | The feeling isn't named: work it out from what someone does | RL.3.3 |
  | 5b | L05b | Close wrong answers, where it now takes inference | RL.3.3 |
  | 5c | L05c | Two people doing different things | RL.3.3 |
  | 6a | N01a | Nonfiction: find details in a fact passage | RI.3.1 |
  | 6b | N01b | What a fact passage is mostly about | RI.3.2 |
  | 7a | L06a | Short fables: key details (who, what, where, when, how) | RL.3.1 |
  | 7b | L06c | Why things happen | RL.3.1, RL.3.3 |
  | 8a | L07a | Did the story say it, or did we figure it out? | RL.3.1 |
  | 8b | L07b | The story said it in different words | RL.3.1 |
  | 8c | L07c | Figure out what the story doesn't say | RL.3.1, RL.3.3 |
  | 9a | N02a | Nonfiction: put the steps in order | RI.3.3, RI.3.8 |
  | 9b | N02b | What makes something happen (cause and effect) | RI.3.3, RI.3.8 |
  | 10a | L08a | Best title for the whole story | RL.3.2 |
  | 10b | L08b | The lesson the fable teaches | RL.3.2 |
  | 11a | L09a | Story parts: setting, problem, how it ends | RL.3.3, RL.3.5 |
  | 12a | L10a | Characters: what they are like and what they want | RL.3.3 |
  | 13a | L11a | A phrase that doesn't mean what it says ("a piece of cake") | RL.3.4, L.3.4a, L.3.5a |
  | 13b | L11b | Nonfiction: bold words, headings and captions | RI.3.4, RI.3.5 |
  | 14a | L12a | Predict what happens next (the story stops early) | RL.3.1, RL.3.3 |
  | 14b | L12b | Who is telling the story: a person in it ("I") or not | RL.3.6 |
  | 15a | N03a | Nonfiction: facts vs what the author thinks | RI.3.6, RI.3.8 |
  | 16a | L13a | Compare two fables, or two fact passages, side by side | RL.3.9, RI.3.9 |
  | 17a | L14a | Longer reading: a 2-paragraph story and article (about 130 words each) | RL.3.10, RI.3.10 |
  | 17b | L14b | 3 paragraphs (about 195 words): what a paragraph is about, and answers that join two paragraphs | RL.3.10, RI.3.8, RI.3.10 |
  | 17c | L14c | A full grade 3 length story and article: 5 paragraphs (about 280 words) | RL.3.10, RI.3.10 |

  Passage lessons read each text once and ask 2 or 3 questions about it (the best-title and prediction lessons ask one per text). Lesson ids are stable, so a cut step leaves a gap and nonfiction has its own `N` ids; what she sees is the step's place in the ladder. The standard for each lesson is in `LEVELS` in [src/content/generator.ts](src/content/generator.ts).

  Texts (every source, with links to the exact public-domain editions, is in [SOURCES.md](SOURCES.md)):
  - 17 Aesop fables from *The Aesop for Children* (1919, public domain): 7 in the book's own words (light edits listed with each) and 10 retold by Claude where the 1919 wording is too hard: [src/content/fables.ts](src/content/fables.ts).
  - 10 fact passages about North American animals, with facts from Thornton W. Burgess, *The Burgess Animal Book for Children* (1920, public domain, Project Gutenberg #2441), in grade 2 to 3 wording. Each has a heading, a picture (an emoji stands in for a photo) with a caption, a bold word and one opinion sentence: [src/content/nonfiction.ts](src/content/nonfiction.ts).
  - 8 pairs to compare (4 fables that teach the same lesson, 4 animal pairs): [src/content/pairs.ts](src/content/pairs.ts).
  - Idioms and point-of-view scenes, built from templates like levels 1 to 5: [src/content/phrases.ts](src/content/phrases.ts).
  - Longer reading: 5 lessons from *McGuffey's Second and Third Eclectic Readers* (1879, public domain) in their own words with light edits, plus 3 stories retold from James Baldwin, *Fifty Famous Stories Retold* (1896) and 3 bird articles with facts from *The Burgess Bird Book for Children* (1919): [src/content/longtexts.ts](src/content/longtexts.ts).
  - Real texts come first. A text in its author's own words is used only if it passes a grade-level gate on that wording (Flesch-Kincaid 4.5 or under, no sentence over 18 words, no archaic words, and Sonnet's grade-fit check) with no more than light edits. The passage pane scrolls, shows paragraph numbers when questions name a paragraph, and scrolls to the highlighted sentence after a miss.

- **Not covered yet** (grade 3 standards this doesn't reach):
  - Reading stamina beyond one grade 3 passage (RL.3.10, RI.3.10): the longest lesson reads two 5-paragraph passages (about 280 words each). Longer chapter books aren't here.
  - Chapters, scenes and stanzas (RL.3.5), and poems: there are no long stories or poems yet.
  - Pictures and maps that add meaning (RL.3.7, RI.3.7): the emoji pictures only stand in for photos.
  - Search tools, sidebars and links (RI.3.5): only headings, captions and bold words.
  - The reader's own point of view versus the author's or narrator's (RL.3.6, RI.3.6): it asks who tells the story and what the author thinks, not what she thinks.
  - Prefixes, suffixes, roots and multiple-meaning words (L.3.4b, c).
  - Written short answers, which MobyMax uses from grade 3: everything here is multiple choice.

- **No lesson menu:** she lands in her next unpassed lesson every time the app opens. After a lesson there is one button: on to the next lesson after a pass, the same lesson with new stories otherwise. Grown-ups can jump to any lesson from the **TimeBack (mock)** panel.
- **Split screen:** the passage is on the left, and one multiple-choice question at a time is on the right.
- **Feedback that teaches looking back:** a wrong answer highlights the sentence that holds the answer, and she tries again. Only first-try answers count toward accuracy.
- **Hints that name the mistake:** each wrong choice knows why it is wrong. Picking another character's feeling says "That's how Leo felt. The question asks about Finn." Picking what someone said asks "Does the story say it is true?"
- **Tip card:** each lesson opens with one card saying what it asks for or what changed, then "Start".
- **Slow-down nudge:** an answer faster than the speed bar (80 ms a word of story and question, between 0.8 and 6 seconds; only the question when the story is the same as the last one) shows "Read the story first, then pick" right away, so she learns about the speed rule before it costs her a lesson.
- **A new variant on every retry:** levels 1 to 5 are built from templates and word lists ([src/content/generator.ts](src/content/generator.ts)), so a retry tests the same skill with different names and feelings. This means she can't pass by memorising answers.
- **Review:** after level 1, about 2 of each lesson's 10 questions come from earlier passed levels. From level 5 on, where stories stop naming the feeling, review only draws on level 5 and later.
- **Alpha's rules** ([src/engine/xp.ts](src/engine/xp.ts)):
  - 1 XP per focused minute, capped at 5 per lesson.
  - 0 XP under 80%, and 80% passes the lesson and unlocks the next one.
  - A lesson pays XP only once.
  - +1 bonus XP for a perfect first try.
  - 0 XP if 3 or more answers come too fast to have been read. The bar scales with reading length, so a three-word sentence isn't held to the same bar as a fable.

## Mock TimeBack

[src/timeback/adapter.ts](src/timeback/adapter.ts) is the interface that the lesson engine talks to, and [src/timeback/mock.ts](src/timeback/mock.ts) is the mock behind it. The mock produces:

- **`TimeSpentEvent`** every 15 seconds, with active and inactive seconds. Time counts as inactive after 60 seconds without input, or while the tab is hidden.
- **`ActivityEvent` (Completed)** once per finished lesson, with `xpEarned`, `totalQuestions`, `correctQuestions`, `masteredUnits` (1 only on the first pass) and a `runId` per attempt.

Lessons have stable ids (`L05b`) and the readable names parents would see in TimeBack's activity feed. A retry gets a fresh `runId` instead of "Attempt N" in its name.

To see the events, click **TimeBack (mock)** in the bottom-right corner. The same panel has the lesson picker and Reset progress. While `npm run dev` runs, they are also appended to `logs/timeback-events.jsonl`.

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

- More long passages, so retries of the longer-reading lessons rotate through more than a story and an article per length.
- Adaptive difficulty instead of fixed lessons: each question already carries its skill and dials, so a picker could choose by what she can do now.

The full design is in the project design doc.

## License

The code is MIT licensed: see [LICENSE](LICENSE). The reading texts keep their own status: public domain, or the license listed for each source in [SOURCES.md](SOURCES.md). The MIT license does not cover them, and any CC BY or CC BY-SA text must keep its attribution (and, for CC BY-SA, its share-alike terms).
