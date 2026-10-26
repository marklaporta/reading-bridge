# Reading Bridge

A scaffolded reading comprehension app for the jump from AlphaPhonics (end of grade 2) to MobyMax grade 3 reading. It starts with one sentence ("Jill was happy." How did Jill feel?) and adds one difficulty at a time.

This is an example app to share with Alpha School, not a production service. It runs locally, has one learner profile, and reports to a **mock** TimeBack that shows exactly what a real integration would send.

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

- **Levels 1 to 8 (15 lessons).** Every question has 4 choices, except "The story said it / We figured it out", which is the question itself. Each lesson adds one new demand; steps that only repeated the one before were cut. Close wrong answers (like happy and proud) only get their own step where the answer has to be worked out; where it is a word match, they are mixed in at random.

  | Step | New demand |
  | --- | --- |
  | 1a | Find the feeling the sentence states |
  | 2a | The story uses a synonym ("glad" means happy) |
  | 3a | Two people, each with their own feeling: check who is asked about |
  | 4a | Said vs true: "Jill said Jack was happy" doesn't tell us how Jack felt |
  | 4b | A third person in the story |
  | 5a | The feeling isn't named: work it out from what someone does |
  | 5b | Close wrong answers, where it now takes inference |
  | 5c | Two people doing different things |
  | 6a | Short fables: key details (who, what, where, when, how) |
  | 6b | Why things happen |
  | 7a | Did the story say it, or did we figure it out? |
  | 7b | The story said it in different words |
  | 7c | Figure out what the story doesn't say |
  | 8a | Best title for the whole story |
  | 8b | The lesson the fable teaches |

  Fable lessons read each fable once and ask 2 or 3 questions about it. Lesson ids are stable, so a cut step leaves a gap (levels 4 and 6 are `L04b`, `L04c`, `L06a`, `L06c`); what she sees is the step's place in its level.

  Levels 6 to 8 use 10 Aesop fables retold from *The Aesop for Children* (1919, public domain), in [src/content/fables.ts](src/content/fables.ts).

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

## Fable variants

```
npm run variants              # 2 new versions of each fable (the default; plenty)
```

A few versions are enough: retries rotate through them in order (the original, then variant 1, then variant 2, then round again), so she never gets the version she just saw when there is another one. A fable with no kept variants just rotates its original. Don't top up dropped variants.

[scripts/make-variants.mjs](scripts/make-variants.mjs) runs `claude -p` on your Claude subscription (no API key). Haiku writes each variant; it is kept only if it passes a structure check, a grade 2 to 3 readability check, and a Sonnet review with a blind answer check. Kept variants go to `src/content/variants.json` and every attempt is logged in `src/content/variants-review.json`.

## Not built yet

- More fable levels (9 and up).
- The nonfiction track.

The full design is in the project design doc.
