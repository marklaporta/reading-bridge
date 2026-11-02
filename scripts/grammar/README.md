# Grammar and punctuation items (conventions strand)

SAT Standard English Conventions questions on real sentences. Each item takes one sentence (and sometimes the one before it) from a mined passage (`src/content/mined/<band>.json`), puts one blank where a grammar or punctuation rule decides the answer, and offers four choices that differ only by that rule. The key is always the author's own wording; a sentence whose original isn't correct by today's rules is skipped, never modernized.

```
node scripts/grammar/pipeline.mjs . --candidates          # up to 60 candidate sentences per node, spread across books
node scripts/grammar/pipeline.mjs . --generate --verify   # writer agent, then a separate verifier agent, per node
node scripts/grammar/pipeline.mjs . --build               # code checks and verdicts: src/content/grammar/bank.json, report.json
```

- Both agents are headless Codex (`codex exec`, gpt-6-astra, read-only sandbox). Writer effort `high`, verifier `xhigh` (`--writer-effort`, `--verifier-effort`). `--calls 6` agents at a time; `--nodes <regex>` to pick nodes. Agent logs go to `logs/grammar/` (gitignored).
- The verifier sees each question with its choices in a fixed shuffled order and no key. It lists every acceptable choice and flags `ambiguous`, `meaning` (choices differ in sense, not rule), `unclear` and `offskill`.
- An item passes only if the key restores the original sentence exactly, the four choices are distinct, the verifier finds exactly one acceptable choice and it is the key, and there are no flags.
- A node that comes up short: `--candidates --top-up --nodes <re>` picks fresh sentences (not offered to that node before, and not already used by another band of the same step), then `--generate --top-up --verify` writes a second round and checks only the new items.
- Work files: `src/content/grammar/work/<node>.json` (candidates, writer output, verdicts). `src/engine/items.ts` loads the bank; a node opens at 8 items like every other real-text skill.
