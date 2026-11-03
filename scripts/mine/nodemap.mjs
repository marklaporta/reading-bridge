// Mapping old graph node ids to new ones when the skill graph changes, so mined
// questions don't have to be regenerated. scripts/mine/node-map.json holds
//   { "old.id@T2": "new.id@T2" }            a rename
//   { "old.id@T2": ["a@T2", "b@T2"] }       a split (needs a retag to choose)
//   { "old.id@T2": null }                   removed (needs a retag, or the item is dropped)
// Ids not in the map stay as they are.

// node-map.json describes the v1 -> v2 migration. Later graph additions do not
// make v2 questions need that split again (v3 added short-text demands).
export const NODE_MAP_VERSION = 2;
export const nodeMapForVersion = (map, graphVersion = 1) => graphVersion >= NODE_MAP_VERSION ? {} : map;

/**
 * Map one target. `retagged` is a target chosen by `llm.mjs --retag`, if any;
 * `valid(id)` says whether an id exists in the current graph.
 */
export function mapTarget(target, map, valid, retagged) {
  if (retagged) {
    return valid(retagged) ? { target: retagged, status: 'retagged' } : { target: retagged, status: 'invalid', problem: `retagged to ${retagged}, which is not in the graph` };
  }
  const has = Object.prototype.hasOwnProperty.call(map, target);
  const to = has ? map[target] : target;
  if (to === null) return { target, status: 'removed', problem: `${target} was removed from the graph; needs a retag` };
  if (Array.isArray(to)) {
    const bad = to.filter((t) => !valid(t));
    if (bad.length) return { target, status: 'invalid', problem: `split targets not in the graph: ${bad.join(', ')}` };
    return { target, status: 'split', choices: to, problem: `${target} was split into ${to.join(', ')}; needs a retag` };
  }
  if (!valid(to)) return { target: to, status: 'invalid', problem: `${to} is not in the graph` };
  return { target: to, status: to === target ? 'same' : 'renamed' };
}

/** Check a whole map against the graph before using it: every new id must exist. */
export function validateMap(map, valid) {
  const problems = [];
  for (const [from, to] of Object.entries(map)) {
    if (to === null) continue;
    for (const t of Array.isArray(to) ? to : [to]) if (!valid(t)) problems.push(`${from} -> ${t}: not in the graph`);
  }
  return problems;
}

/** Items whose target needs a retag: split or removed nodes (and, with onlyUnmapped, not already retagged). */
export function needsRetag(target, map, retagged, onlyUnmapped) {
  if (onlyUnmapped && retagged) return false;
  const to = Object.prototype.hasOwnProperty.call(map, target) ? map[target] : target;
  return to === null || Array.isArray(to);
}
