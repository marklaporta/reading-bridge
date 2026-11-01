// Hand-checked fixes to mined questions (src/content/mined/overrides.json, written by
// the question-quality work), applied last by `llm.mjs --collect`. An override applies
// only while the item still has the prompt and answer it was written against; "drop"
// fails the item, "set" patches it and the gates run again on the patched question.
//
// overrides.json: { "note": "...", "items": { "<item id>": { "match": { "prompt", "answer" },
//   "drop": true, "reason" } | { "match": {...}, "set": { "prompt", "answer", "lures",
//   "evidence", "kind", "explain", "target" }, "reason" } } }

const norm = (t) => (t ?? '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

/**
 * Apply overrides to collected items in place. `recheck(item)` returns the gate
 * problems of a patched question (empty when it passes). Returns the counts.
 */
export function applyOverrides(items, overrides, recheck) {
  const counts = { applied: 0, dropped: 0, stale: 0, failedRecheck: 0, missing: 0 };
  const byId = new Map(items.map((i) => [i.id, i]));
  for (const [id, o] of Object.entries(overrides?.items ?? {})) {
    const item = byId.get(id);
    if (!item) {
      counts.missing++;
      continue;
    }
    if (norm(item.prompt) !== norm(o.match?.prompt) || norm(item.answer) !== norm(o.match?.answer)) {
      counts.stale++;
      continue;
    }
    if (o.drop) {
      item.passed = false;
      item.problems = [...(item.problems ?? []), `override: drop${o.reason ? ` (${o.reason})` : ''}`];
      counts.dropped++;
      continue;
    }
    if (o.set) {
      Object.assign(item, o.set);
      item.override = o.reason ?? true;
      const problems = recheck(item);
      if (problems.length) {
        item.passed = false;
        item.problems = [...(item.problems ?? []), ...problems.map((p) => `after override: ${p}`)];
        counts.failedRecheck++;
      }
      counts.applied++;
    }
  }
  return counts;
}
