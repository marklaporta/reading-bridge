# TimeBack integration

Reading Bridge talks to TimeBack only through [src/timeback/adapter.ts](src/timeback/adapter.ts). This example uses the mock in [src/timeback/mock.ts](src/timeback/mock.ts), which shows each event in the developer panel and appends it to `logs/timeback-events.jsonl` while `npm run dev` runs. A real client implements the same three methods.

## The activity

Every session is one activity:

| Field | Value |
| --- | --- |
| `activity.id` | `reading-practice` (stable; never changes) |
| `activity.name` | "Reading practice, 15 min: main idea, key details" (minutes chosen, then the two skills practised most) |
| `runId` | a fresh UUID per session |

There are no lessons any more, so ids like `L05b` are no longer sent.

## Events

| When | Event | Contents |
| --- | --- | --- |
| Every 15 seconds during a session | `TimeSpentEvent` | active / inactive seconds in the window. Inactive: tab hidden, or no input for 60 seconds. |
| Session ends: time up, "I'm done for now", or auto-finish | `ActivityEvent`, action `Completed` | `xpEarned` (rounded session total), `totalQuestions`, `correctQuestions` (right first time), `masteredUnits` (skills newly confirmed this session), `expectedXp` (sum of expected minutes of the questions served) |
| Page hidden (`pagehide`) | `flushOnExit` | the real adapter sends queued events with `navigator.sendBeacon`; the mock logs it |

## XP

XP is earned per question from the expected time for an average reader at the question's grade (src/engine/expected-time.ts): expected seconds / 60, for a right first answer only. The session pays 0 under 80% right the first time, or with 3 or more rapid guesses (an answer faster than the words on screen can be read at 400 words a minute, plus a second, at least 1.5 seconds). It pays at most 4 XP per focused minute. No misses adds 10% (at least 1). `xpEarned` is the rounded session total; `expectedXp` lets TimeBack compare it with the average pace.

## Never lost, never twice

- The app saves its whole state after every answer (one versioned localStorage key, written atomically).
- Back in the same tab within 30 minutes: the session carries on, same `runId`.
- Reopened after 30 minutes, or from a closed tab: the old session is finished on load and its `Completed` event sent with the focused time and answers it had. If the tab was hidden for more than 30 minutes and then shown again, the same happens.
- A `runId` is reported at most once (the app keeps the last 200 reported run ids), and a session with no answers is never reported. A real backend should also deduplicate by `runId`, since a beacon and a later completion can both arrive.
