// Remediation from repeated misses. Each node keeps a short log of answers where it
// was the target or a strong component. A node is flagged "needs work" when, as
// target, it has 3 or more misses in its last 5 attempts, or 2 misses in a row on
// items predicted at 0.75 or more; one isolated miss is a slip. The diagnosis adds
// up the blame each tagged component took on those misses: components with at least
// 40% of it are the weak nodes and get practised as targets on easier items until
// developed, then the flagged node comes back a few questions later. If no
// component stands out, the flagged node itself gets easier items and its tip
// again. A weak node that trips the trigger in turn is diagnosed one level further
// down, up to depth 3, never revisiting a node within one episode. When a node's own
// questions are all too hard, the scheduler backs up one step (stepsBack in graph.ts);
// 3 right in a row there count as that node shored up (or, for easier items, as the
// streak), so the episode moves on and the node is tried again rather than looping.
import { NODE, stepsBack } from '../graph/graph';
import type { Bank } from './items';
import { standardP, type Estimates } from './model';
import { DEVELOPED_P, type ProgressMap } from './srs';

export interface LogEntry {
  itemId: string;
  correct: boolean;
  asTarget: boolean;
  predicted: number;
  blame: Record<string, number>;
  at: number;
}

export type MissLog = Record<string, LogEntry[]>;

export interface Episode {
  id: string;
  /** The node that tripped the trigger. */
  node: string;
  depth: number;
  /** Nodes already diagnosed in this chain of episodes (no loops). */
  visited: string[];
  reason: string;
  blameTable: { node: string; blame: number; share: number; predicted: number }[];
  /** Weak components being shored up; empty when the weakness is in the node itself. */
  weak: string[];
  /** Weak nodes done (developed again). */
  done: string[];
  stage: 'shoring' | 'easier' | 'returning';
  /** Questions to wait before coming back to the flagged node. */
  returnAfter: number;
  startedAt: number;
  /** Items missed when the episode started (for the tagging-suspect log). */
  items: string[];
  /** Set when the weak components were fixed and the node came back. */
  returnedAt?: number;
  /** For an easier-items episode: right answers in a row since it started. */
  streak: number;
  /** Right answers in a row one step back from a node being shored up, by that node. */
  backStreak?: Record<string, number>;
}

export interface Suspect {
  node: string;
  items: string[];
  components: string[];
  at: number;
}

export interface RemediationState {
  log: MissLog;
  /** Open episodes; the last one is the deepest. */
  episodes: Episode[];
  /** Closed episodes whose weak components were fixed, by node (to spot mis-tagging). */
  fixed: Record<string, { components: string[]; at: number }>;
  suspects: Suspect[];
}

export const emptyRemediation = (): RemediationState => ({ log: {}, episodes: [], fixed: {}, suspects: [] });

const LOG_SIZE = 10;
const WEAK_SHARE = 0.4;
const MAX_DEPTH = 3;
const RETURN_AFTER = 3;
const BACK_STREAK = 3;

/** Record an answer in the miss log of every strongly tagged node. Rapid guesses are ignored by the caller. */
export function logAnswer(log: MissLog, entry: Omit<LogEntry, 'asTarget'>, tags: { node: string; weight: number; role: string }[]): MissLog {
  const out = { ...log };
  for (const t of tags) {
    if (t.role !== 'target' && t.weight < 0.5) continue;
    out[t.node] = [...(out[t.node] ?? []), { ...entry, asTarget: t.role === 'target' }].slice(-LOG_SIZE);
  }
  return out;
}

/** Why the node trips the trigger, or undefined. */
export function trigger(log: LogEntry[] = []): string | undefined {
  const asTarget = log.filter((e) => e.asTarget);
  const last5 = asTarget.slice(-5);
  const misses = last5.filter((e) => !e.correct).length;
  if (misses >= 3) return `${misses} misses in the last ${last5.length} tries`;
  const last2 = asTarget.slice(-2);
  if (last2.length === 2 && last2.every((e) => !e.correct && e.predicted >= 0.75)) return '2 misses in a row on questions she was expected to get';
  return undefined;
}

/** Sum the blame on the node's recent misses and pick the components that stand out. */
export function diagnose(node: string, log: LogEntry[], est: Estimates, bank: Bank, now: number, exclude: string[] = []) {
  const missed = log.filter((e) => e.asTarget && !e.correct).slice(-5);
  const totals = new Map<string, number>();
  for (const e of missed) for (const [k, v] of Object.entries(e.blame)) totals.set(k, (totals.get(k) ?? 0) + v);
  // Prerequisites of the node in the graph are candidates too, even with no blame yet.
  for (const p of NODE[node]?.prereqs ?? []) if (NODE[p.id]?.available && !totals.has(p.id)) totals.set(p.id, 0);
  const total = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const table = [...totals.entries()]
    .map(([id, blame]) => ({ node: id, blame: +blame.toFixed(3), share: +(blame / total).toFixed(3), predicted: +standardP(est, id, bank.standardB.get(id) ?? 0, now).toFixed(3) }))
    .sort((a, b) => b.share - a.share || a.predicted - b.predicted);
  const weak = table.filter((r) => r.node !== node && r.share >= WEAK_SHARE && !exclude.includes(r.node) && NODE[r.node]?.available && (bank.byTarget.get(r.node)?.length ?? 0) > 0).map((r) => r.node);
  return { table, weak, items: missed.map((e) => e.itemId) };
}

/**
 * After an answer on `node` (as target): open an episode if it trips the trigger,
 * advance open episodes, and log suspected mis-tagging. Returns the new state.
 */
export function afterAnswer(
  state: RemediationState,
  answered: { target: string; correct: boolean },
  est: Estimates,
  progress: ProgressMap,
  bank: Bank,
  now: number,
  newId: () => string,
): RemediationState {
  let episodes: Episode[] = state.episodes.map((e) => ({ ...e, done: [...e.done], backStreak: { ...e.backStreak } }));
  let { fixed, suspects } = state;
  const isDeveloped = (id: string) => {
    const p = progress[id];
    return !!p && (p.status === 'reviewing' || p.status === 'confirmed') && standardP(est, id, bank.standardB.get(id) ?? 0, now) >= DEVELOPED_P;
  };

  // Advance open episodes.
  for (const e of episodes) {
    if (e.stage === 'shoring') {
      for (const w of e.weak) {
        if (e.done.includes(w) || !stepsBack(w).includes(answered.target)) continue;
        e.backStreak = { ...e.backStreak, [w]: answered.correct ? (e.backStreak?.[w] ?? 0) + 1 : 0 };
      }
      for (const w of e.weak) if (!e.done.includes(w) && (isDeveloped(w) || (e.backStreak?.[w] ?? 0) >= BACK_STREAK)) e.done.push(w);
      if (e.done.length === e.weak.length) {
        e.stage = 'returning';
        e.returnAfter = RETURN_AFTER;
      }
    } else if (e.stage === 'returning' && answered.target !== e.node) {
      e.returnAfter = Math.max(0, e.returnAfter - 1);
    } else if (e.stage === 'easier' && (answered.target === e.node || stepsBack(e.node).includes(answered.target))) {
      e.streak = answered.correct ? e.streak + 1 : 0;
    }
  }
  // Close episodes that are resolved: back on the node and getting it right, or easier items working.
  const closed: Episode[] = [];
  episodes = episodes.filter((e) => {
    const resolved =
      (e.stage === 'returning' && e.returnAfter === 0 && answered.target === e.node && answered.correct) ||
      (e.stage === 'easier' && e.streak >= 3);
    if (resolved) closed.push(e);
    return !resolved;
  });
  for (const e of closed) if (e.weak.length) fixed = { ...fixed, [e.node]: { components: e.weak, at: now } };

  // A new trigger on the node just answered.
  const why = trigger(state.log[answered.target]);
  const open = episodes.find((e) => e.node === answered.target);
  if (why && !answered.correct && !open) {
    const parent = episodes.find((e) => e.weak.includes(answered.target));
    const depth = parent ? parent.depth + 1 : 1;
    const visited = [...new Set(parent ? [...parent.visited, answered.target] : [answered.target])];
    if (depth <= MAX_DEPTH) {
      const d = diagnose(answered.target, state.log[answered.target] ?? [], est, bank, now, visited);
      // Fixed before, and failing again anyway: the tags on these items may be wrong.
      const before = fixed[answered.target];
      if (before && before.components.every((c) => isDeveloped(c))) {
        suspects = [...suspects, { node: answered.target, items: d.items, components: before.components, at: now }];
        const { [answered.target]: _, ...rest } = fixed;
        fixed = rest;
      }
      episodes = [
        ...episodes,
        {
          id: newId(),
          node: answered.target,
          depth,
          visited: [...new Set([...visited, ...d.weak])],
          reason: why,
          blameTable: d.table,
          weak: d.weak,
          done: [],
          stage: d.weak.length ? 'shoring' : 'easier',
          returnAfter: 0,
          startedAt: now,
          items: d.items,
          streak: 0,
        },
      ];
    }
  }
  return { ...state, episodes, fixed, suspects };
}

/** Nodes paused for new items (flagged, still being shored up or waiting to return). */
export function pausedNodes(state: RemediationState) {
  return new Set(state.episodes.filter((e) => e.stage === 'shoring' || (e.stage === 'returning' && e.returnAfter > 0)).map((e) => e.node));
}

/** What remediation wants practised now, deepest episode first. */
export function remediationTargets(state: RemediationState): { node: string; pTarget: number; reason: 'shore-up' | 'easier' | 'return'; episode: Episode }[] {
  const out: { node: string; pTarget: number; reason: 'shore-up' | 'easier' | 'return'; episode: Episode }[] = [];
  for (const e of [...state.episodes].reverse()) {
    if (e.stage === 'shoring') for (const w of e.weak) if (!e.done.includes(w)) out.push({ node: w, pTarget: 0.85, reason: 'shore-up', episode: e });
    if (e.stage === 'easier') out.push({ node: e.node, pTarget: 0.92, reason: 'easier', episode: e });
    if (e.stage === 'returning' && e.returnAfter === 0) out.push({ node: e.node, pTarget: 0.8, reason: 'return', episode: e });
  }
  return out;
}
