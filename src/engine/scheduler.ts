// Picks what she reads next: one passage and 1 to 3 questions on it, from different
// skills where possible. Candidates are remediation targets, overdue reviews, the
// nodes she is developing and frontier nodes. New work aims for a predicted 0.80,
// reviews for 0.90; when the session's accuracy heads under 84% the targets move up
// so sessions land around 83 to 88% (Alpha pays no XP under 80%). Choice is purely
// by learning value: long passages get no XP preference.
import { bandIndex, NODE } from '../graph/graph';
import type { Bank, Item } from './items';
import type { LearnerState } from './learner';
import { estimate, predict } from './model';
import { pausedNodes, remediationTargets } from './remediation';
import { DAY, dueReviews, STRONG_WEIGHT, statuses, type Status } from './srs';

export type Mode = 'new' | 'review' | 'remediation';

export interface Planned {
  itemId: string;
  mode: Mode;
  predicted: number;
}

export interface Block {
  passageId: string;
  items: Planned[];
}

export interface SessionContext {
  answered: number;
  correct: number;
  /** Strands of the questions asked so far this session, most recent last. */
  strands: string[];
  /** Band index of the last new-work question, if any. */
  lastNewBand?: number;
  /** Items already served this session. */
  served: Set<string>;
}

export const NO_REPEAT_DAYS = 30;
export const NEW_P = 0.8;
export const REVIEW_P = 0.9;
const MAX_PER_PASSAGE = 3;
/** Frontier nodes on harder texts get a little priority, so a strong reader climbs fast. */
const CLIMB = 0.25;
const PLACEMENT_DROP = 0.12;

interface Candidate {
  node: string;
  mode: Mode;
  pTarget: number;
  priority: number;
}

/** Shift targets up when the session is going badly, a little down when it is easy. */
export function easing(ctx: SessionContext) {
  if (ctx.answered < 3) return 0;
  const acc = ctx.correct / ctx.answered;
  if (acc < 0.84) return Math.min(0.12, (0.86 - acc) * 1.2);
  if (acc > 0.92 && ctx.answered >= 5) return -0.03;
  return 0;
}

export function candidates(state: LearnerState, bank: Bank, now: number, status = statuses(state.progress, state.estimates, bank, now)): Candidate[] {
  const out = new Map<string, Candidate>();
  const add = (c: Candidate) => {
    const prev = out.get(c.node);
    if (!prev || prev.priority < c.priority) out.set(c.node, c);
  };
  const paused = pausedNodes(state.remediation);
  for (const r of remediationTargets(state.remediation)) add({ node: r.node, mode: 'remediation', pTarget: r.pTarget, priority: 3 });
  for (const id of dueReviews(state.progress, now)) {
    if (paused.has(id)) continue;
    const overdue = (now - state.progress[id].due) / DAY;
    add({ node: id, mode: 'review', pTarget: REVIEW_P, priority: 1 + Math.min(2, overdue * 0.3) });
  }
  for (const [id, s] of Object.entries(status)) {
    if (paused.has(id) || !NODE[id].available) continue;
    if (s === 'developing') add({ node: id, mode: 'new', pTarget: NEW_P, priority: 0.6 + 0.1 * bandIndex(NODE[id].band) });
    if (s === 'frontier') add({ node: id, mode: 'new', pTarget: NEW_P, priority: 0.4 + CLIMB * bandIndex(NODE[id].band) });
  }
  return [...out.values()];
}

function fresh(item: Item, state: LearnerState, ctx: SessionContext, now: number) {
  if (ctx.served.has(item.id)) return false;
  const last = state.history[item.id];
  return last === undefined || now - last >= NO_REPEAT_DAYS * DAY;
}

/** Plan the next passage, or undefined when nothing is left to ask. */
export function nextBlock(state: LearnerState, bank: Bank, ctx: SessionContext, now: number): Block | undefined {
  return plan(state, bank, ctx, now, false) ?? plan(state, bank, ctx, now, true);
}

/**
 * One planning pass. The relaxed pass runs only when the strict one finds nothing
 * (every fresh item too hard, or a node's items used up): it also offers extra
 * practice on developed skills and accepts harder items.
 */
function plan(state: LearnerState, bank: Bank, ctx: SessionContext, now: number, relaxed: boolean): Block | undefined {
  const status = statuses(state.progress, state.estimates, bank, now);
  const cands = candidates(state, bank, now, status);
  if (relaxed) {
    for (const [id, s] of Object.entries(status)) {
      if ((s === 'reviewing' || s === 'confirmed') && !cands.some((c) => c.node === id)) cands.push({ node: id, mode: 'review', pTarget: REVIEW_P, priority: 0 });
    }
  }
  if (!cands.length) return undefined;
  const shift = easing(ctx);
  const due = new Set(dueReviews(state.progress, now));
  const recent = ctx.strands.slice(-2);
  const sameStrandRun = (strand: string) => recent.length === 2 && recent.every((s) => s === strand);
  const seenOriginals = new Set(
    Object.keys(state.history).map((id) => bank.passages.get(bank.byId.get(id)?.passageId ?? '')?.originalId),
  );
  const passageSeen = (passageId: string) => seenOriginals.has(bank.passages.get(passageId)?.originalId);

  let best: { item: Item; cand: Candidate; score: number; p: number } | undefined;
  for (const c of cands) {
    // While a skill is still uncertain, a slightly harder item tells us more, so a
    // strong reader places quickly; the target settles at 0.80 as the estimate firms up.
    const placing = c.mode === 'new' ? PLACEMENT_DROP * Math.max(0, Math.min(1, (estimate(state.estimates, c.node, now).variance - 0.8) / 2)) : 0;
    const pT = Math.min(0.95, c.pTarget + shift - placing);
    for (const item of bank.byTarget.get(c.node) ?? []) {
      if (!fresh(item, state, ctx, now)) continue;
      if (c.mode !== 'review' && ctx.lastNewBand !== undefined && Math.abs(bandIndex(item.band) - ctx.lastNewBand) > 1) continue;
      const p = predict(state.estimates, item, now);
      if (c.mode === 'new' && p < (relaxed ? 0.35 : 0.55)) continue;
      let score = c.priority - 8 * Math.abs(p - pT);
      // Repetition compression: other due reviews this item also covers.
      score += 0.5 * item.skills.filter((t) => t.role === 'component' && t.weight >= STRONG_WEIGHT && due.has(t.node)).length;
      if (sameStrandRun(item.strand)) score -= 2;
      // Real texts in the author's own words come before retellings and templates.
      if (item.origin === 'mined') score += 0.3;
      if (c.mode === 'review' && passageSeen(item.passageId)) score -= 0.3;
      if (!best || score > best.score) best = { item, cand: c, score, p };
    }
  }
  if (!best) return undefined;

  // Fill the passage with up to two more questions on other skills she can work on.
  const planned: Planned[] = [{ itemId: best.item.id, mode: best.cand.mode, predicted: best.p }];
  const used = new Set([best.item.target]);
  const candByNode = new Map(cands.map((c) => [c.node, c]));
  const companions = (bank.byPassage.get(best.item.passageId) ?? [])
    .filter((i) => !used.has(i.target) && fresh(i, state, ctx, now))
    .map((i) => {
      const c = candByNode.get(i.target);
      const s: Status | undefined = status[i.target];
      const p = predict(state.estimates, i, now);
      const pT = Math.min(0.95, (c?.pTarget ?? NEW_P) + shift);
      const ok = c ? p >= 0.6 : (s === 'reviewing' || s === 'confirmed') && p >= 0.75;
      return { i, c, p, ok, score: (c?.priority ?? 0) - 8 * Math.abs(p - pT) };
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.score - a.score);
  for (const x of companions) {
    if (planned.length >= MAX_PER_PASSAGE) break;
    if (used.has(x.i.target)) continue;
    used.add(x.i.target);
    planned.push({ itemId: x.i.id, mode: x.c?.mode ?? 'review', predicted: x.p });
  }
  return { passageId: best.item.passageId, items: planned };
}
