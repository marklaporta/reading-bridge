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

- **Levels 1 to 5, three steps each (15 lessons).** Each step turns one dial by one notch:

  | Level | Skill | Steps a, b, c |
  | --- | --- | --- |
  | 1 | Find the stated feeling | 2, 3, then 4 choices |
  | 2 | Pick the exact feeling | 1, 2, then 3 close choices |
  | 3 | A word that means the same ("glad" means happy) | 0, 1, then 2 close choices (never one the story word could also mean, like "scared" for "nervous") |
  | 4 | Two characters | one sentence, two sentences, close feelings |
  | 5 | Said vs true ("Jill said Jack was happy") | what they said, said or true?, three characters |

- **No lesson menu:** she lands in her next unpassed lesson every time the app opens. After a lesson there is one button: on to the next lesson after a pass, the same lesson with new stories otherwise. Grown-ups can jump to any lesson from the **TimeBack (mock)** panel.
- **Split screen:** the passage is on the left, and one multiple-choice question at a time is on the right.
- **Feedback that teaches looking back:** a wrong answer highlights the sentence that holds the answer, and she tries again. Only first-try answers count toward accuracy.
- **Hints that name the mistake:** each wrong choice knows why it is wrong. Picking another character's feeling says "That's how Leo felt. The question asks about Finn." Picking what someone said asks "Does the story say it is true?"
- **Slow-down nudge:** an answer faster than 1.2 seconds shows "Read the story first, then pick" right away, so she learns about the speed rule before it costs her a lesson.
- **A new variant on every retry:** levels 1 to 5 are built from templates and word lists ([src/content/generator.ts](src/content/generator.ts)), so a retry tests the same skill with different names and feelings. This means she can't pass by memorising answers.
- **Review:** after level 1, about 2 of each lesson's 10 questions come from earlier passed levels.
- **Alpha's rules** ([src/engine/xp.ts](src/engine/xp.ts)):
  - 1 XP per focused minute, capped at 5 per lesson.
  - 0 XP under 80%, and 80% passes the lesson and unlocks the next one.
  - A lesson pays XP only once.
  - +1 bonus XP for a perfect first try.
  - 0 XP if 3 or more answers come too fast to have been read.

## Mock TimeBack

[src/timeback/adapter.ts](src/timeback/adapter.ts) is the interface that the lesson engine talks to, and [src/timeback/mock.ts](src/timeback/mock.ts) is the mock behind it. The mock produces:

- **`TimeSpentEvent`** every 15 seconds, with active and inactive seconds. Time counts as inactive after 60 seconds without input, or while the tab is hidden.
- **`ActivityEvent` (Completed)** once per finished lesson, with `xpEarned`, `totalQuestions`, `correctQuestions`, `masteredUnits` (1 only on the first pass) and a `runId` per attempt.

Lessons have stable ids (`L05b`) and the readable names parents would see in TimeBack's activity feed. A retry gets a fresh `runId` instead of "Attempt N" in its name.

To see the events, click **TimeBack (mock)** in the bottom-right corner. The same panel has the lesson picker and Reset progress. While `npm run dev` runs, they are also appended to `logs/timeback-events.jsonl`.

The event shapes come from TimeBack's public docs (docs.timeback.com, beta) and a parent's view of the TimeBack pages. Check the field names against the TimeBack SDK before wiring in a real client.

## Not built yet

- Levels 6 to 12: real public-domain passages, with AI-made variants and automated grade-level review.
- The nonfiction track.

The full design is in the project design doc.
