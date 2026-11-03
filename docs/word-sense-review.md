# Word-sense review — 2026-11-02

Reviewed every served item in `src/content/mined/bank.json` at T0–T3, reading
the passage (both texts for pairs), prompt, key and all lures. The candidate
list in `scripts/mine/checks.mjs` helped prioritize possible sense conflicts;
items without candidates were read too. T4–T7 were not part of this review.

| Band | Items checked | Fixed | Dropped |
| --- | ---: | ---: | ---: |
| T0 | 111 | 2 | 0 |
| T1 | 196 | 0 | 0 |
| T2 | 343 | 2 | 0 |
| T3 | 267 | 0 | 0 |
| Total | 917 | 4 | 0 |

Changes are guarded by the original prompt and answer in `overrides.json`.

| Item | Judgement and action |
| --- | --- |
| `mcguffey-first-reader-t0-072-r1-q1` | **draw:** pull, not make a picture. Key becomes “pull the cart”; “make a picture” becomes a lure. The explanation names Bess and her doll. |
| `mcguffey-second-reader-t0-028-q1` | **still:** without moving, not emotionally calm. Key becomes “Sat without moving”; the passage does not establish her feelings. |
| `burgess-bird-book-t2-005-r2-q1` | **home / house:** can mean an animal's dwelling, not just a human dwelling. Both could describe the keyed nest. Replace these lures with a path and a fence. |
| `burgess-bird-book-t2-014-q1` | **iridescence:** rainbow-like sheen and shifting colors overlap; the rainbow lure is defensible too. Repair the vocabulary question by asking about **homely** in the same passage: “plain and not pretty,” with “warm and cozy” as the alternate-sense lure. Sentences s6 and s8 contrast Peter's old view with the bird's beauty, ruling out the cozy sense and satisfying the vocabulary gate. |

Correct contextual readings were retained, including **bills** as bird beaks
(`burgess-bird-book-t1-057-r1-q3`), **bounds** as leaps
(`burgess-animal-book-t1-037-q1`), **presently** as after a short time
(`burgess-bird-book-t3-002-q1`), **spring** as a water source
(`fifty-famous-stories-retold-t3-020-q1`), and **runs out** as flows out
(`just-so-stories-t3-002-q2`). A common meaning ruled out by the text is a
valid lure; a second meaning still defensible in context is not.

## Pipeline policy

The code check returns candidates, not automatic failures. It prioritizes
listed words shared by passage and prompt, key, lures or `word`, and also
includes passage-only words to catch implicit paraphrase questions such as
“What will Robert make him do?” Inflected forms and hyphenated words are checked.

New reviews carry `wordSensePolicy: 1`. The reviewer still sees shuffled choices
without the key, and judges whether each choice answers the question defensibly
in context. The `wordSense` gate requires the key(s) to be supported and each
lure to be ruled out; missing or non-boolean judgements fail flagged items.
Unflagged items need no extra judgement. All other gates, including the content
screen and vocabulary gate, retain their existing rules.

As with the existing vocabulary policy, saved reviews from before this rule
remain collectible without new model calls; they are not retroactively treated
as having supplied word-sense verdicts. This manual review covers the 917 served
T0–T3 items in those saved runs. Overrides apply last and still pass through the
existing code gates on collection.

## Collection compatibility

The initial collection also removed 150 unrelated served items. Running the
original collector and overrides reproduced all 150 removals: after the graph
advanced to v3, it incorrectly reapplied `node-map.json`'s v1→v2 splits to v2
runs. The migration now checks its own version boundary, preserving those
already-classified items and retaining the retag requirement for v1 runs.
No content or quality gate was relaxed. The final bank differs from the input
bank only by the four fixes above; no items or passages are removed.

## Validation

- `node scripts/mine/llm.mjs . --collect`: all four new overrides apply and
  pass the patched-item code gates. The bank still has 3,822 items.
- `npx tsc --noEmit`: passed.
- `npx vitest run --configLoader native --no-cache`: 41 files, 429 tests passed.
- `git diff --check`: passed.
