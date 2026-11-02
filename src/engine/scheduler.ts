// Picks what she reads next: one passage and 1 to 3 questions on it, from different
// skills where possible. Candidates are remediation targets, overdue reviews, the
// nodes she is developing and frontier nodes. New work aims for a predicted 0.80,
// reviews for 0.90; when the session's accuracy heads under 84% the targets move up
// so sessions land around 83 to 88% (Alpha pays no XP under 80%). Choice is purely
// by learning value: long passages get no XP preference.
//
// Placement probe: when she would likely get a key-details question at the band above
// the highest one she has reached (predicted 0.7 or more), offer one. A pass satisfies
// that band's level node at once, which opens the band, so a strong reader climbs a
// band in a question or two instead of working through the breadth below it first. A
// missed probe waits a day before that band is probed again. While the level node has
// had only a few tries, the probe may also go by what its prerequisites predict, so one
// early miss can't keep a band shut while she does well below it.
import { BANDS, bandIndex, gates, levelNode, NODE, stepsBack } from '../graph/graph';
import type { Bank, Item } from './items';
import type { LearnerState } from './learner';
import { estimate, predict } from './model';
import { pausedNodes, remediationTargets } from './remediation';
import { DAY, dueReviews, reachedBand, satisfied, STRONG_WEIGHT, statuses, type Status } from './srs';

export type Mode = 'new' | 'review' | 'remediation';

/**
 * Where a question came from, in the order a skill falls back when it runs out:
 * a real-text question she has never answered, a real-text one she answered long
 * enough ago to have forgotten it, then an AI-written passage (template or retelling).
 */
export type Source = 'fresh' | 'repeat' | 'ai';

export interface Planned {
  itemId: string;
  mode: Mode;
  predicted: number;
  /** A placement probe: a pass opens the next band. */
  probe?: boolean;
  /** Which fallback served it (for coverage; she sees no difference). */
  source?: Source;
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
  /** Band index of the last new-work question, if any (kept for the summary; not used to gate). */
  lastNewBand?: number;
  /** Difficulty of the last new-work question, if any: new work moves from it in small steps. */
  lastNewB?: number;
  /** Items already served this session. */
  served: Set<string>;
  /** Target skills of the questions asked so far this session, most recent last. */
  targets?: string[];
  /** Answers that count as reading (no rapid guesses, nothing under the reading floor), and how many were right. */
  valid?: number;
  validCorrect?: number;
}

export const NO_REPEAT_DAYS = 30;
/** A real-text question comes back only after this many days and FORGET_ANSWERS other answers. */
export const FORGET_DAYS = 14;
export const FORGET_ANSWERS = 50;
const SOURCE_ORDER: Record<Source, number> = { fresh: 0, repeat: 1, ai: 2 };
export const NEW_P = 0.8;
export const REVIEW_P = 0.9;
const MAX_PER_PASSAGE = 3;
/** Frontier nodes on harder texts get a little priority, so a strong reader climbs fast. */
const CLIMB = 0.25;
const PLACEMENT_DROP = 0.12;
/** Largest difficulty step (logits) between consecutive new-work questions: about one band. */
export const MAX_STEP_B = 1.5;
/** New work's passage is at most this many times the longest of her last RECENT_PASSAGES passages
 *  (the longest, not the median: short reviews in between shouldn't hold her back). */
export const LENGTH_STEP = 1.6;
const RECENT_PASSAGES = 6;
/** A skill whose every item is over LENGTH_STEP may still serve its shortest, up to this many times. */
export const LENGTH_FALLBACK = 2.5;
/** How much new work prefers a passage near the length cap over a short one. */
export const LENGTH_PULL = 0.6;
/** Priority of practice on skills she knows while a session is being eased (new work is 0.4 to 1). */
const LEAN_ON_REVIEWS = 1;
export const PROBE_P = 0.7;
/**
 * Priority of a due review: above any new work (up to 2.15 at T7) so checks are never
 * starved by climbing, below probes (2.5) and remediation (3).
 */
const DUE_REVIEW = 2.2;
/** Penalty for a skill's third question in a row (remediation's priority is 3). */
const SAME_SKILL_RUN = 3;
/** Questions answered since a missed probe before it may be tried again the same day. */
export const PROBE_RETRY_AFTER = 8;
/** Accuracy since a missed probe needed to try it again. */
const RETRY_ACCURACY = 0.85;
const STRUGGLING = 0.04;
const PROBE_PRIORITY = 2.5;
/** Up to this many tries on a level node, a probe may also go by its prerequisites. */
const SECOND_LOOK_TRIES = 3;

interface Candidate {
  node: string;
  mode: Mode;
  pTarget: number;
  priority: number;
  probe?: boolean;
}

/**
 * Easing for Alpha's XP gate (no XP for a session under 80%), session-local and
 * evidence-driven: only while this session's accuracy on valid answers (rapid
 * guesses and answers under the reading floor left out) is under EASE.floor, the
 * XP line itself, are targets raised, by (safe - accuracy) * gain up to maxShift,
 * after at least minValid valid answers. At or above the line nothing is eased, so a
 * reader who is passing is never eased; nothing carries over between sessions. Above
 * 90% (after 5 answers) new work steps up a little. EASE.mode 'none' turns easing off
 * (option A, for comparison). The rolling cross-session easing (option C) is gone.
 */
export const EASE = { mode: 'session' as 'session' | 'none', floor: 0.8, safe: 0.86, gain: 2.5, maxShift: 0.12, minValid: 3 };

export function easing(ctx: SessionContext) {
  const answered = ctx.valid ?? ctx.answered;
  const correct = ctx.validCorrect ?? ctx.correct;
  if (answered < EASE.minValid) return 0;
  const acc = correct / answered;
  if (acc < EASE.floor) return EASE.mode === 'session' ? Math.min(EASE.maxShift, (EASE.safe - acc) * EASE.gain) : 0;
  if (acc > 0.9 && answered >= 5) return -0.03;
  return 0;
}

/** Whether easing is on now (the session is under the XP line): a block planned on one side is re-planned on the other. */
export const eased = (ctx: SessionContext) => easing(ctx) > 0;

/**
 * Easing and the placement drop pull the target in opposite directions; when both
 * push the same way (the step-up above 90% and placement both lower it) they don't
 * add up: the target moves no further than the larger of the two alone.
 */
export function adjustTarget(pTarget: number, shift: number, placing: number) {
  const down = -placing;
  const delta = Math.sign(shift) === Math.sign(down) ? (Math.abs(shift) > Math.abs(down) ? shift : down) : shift + down;
  return Math.min(0.95, pTarget + delta);
}

export function candidates(state: LearnerState, bank: Bank, now: number, status = statuses(state.progress, state.estimates, bank, now)): Candidate[] {
  const out = new Map<string, Candidate>();
  const add = (c: Candidate) => {
    const prev = out.get(c.node);
    if (!prev || prev.priority < c.priority) out.set(c.node, c);
  };
  const paused = pausedNodes(state.remediation);
  for (const r of remediationTargets(state.remediation)) {
    add({ node: r.node, mode: 'remediation', pTarget: r.pTarget, priority: 3 });
    // When its own questions are all too hard, back up a step: what it is gated on (an easier text, a simpler skill).
    for (const id of stepsBack(r.node)) add({ node: id, mode: 'remediation', pTarget: r.pTarget, priority: 2.9 });
  }
  for (const id of dueReviews(state.progress, now)) {
    if (paused.has(id)) continue;
    const overdue = (now - state.progress[id].due) / DAY;
    add({ node: id, mode: 'review', pTarget: REVIEW_P, priority: DUE_REVIEW + Math.min(0.25, overdue * 0.05) });
  }
  for (const [id, s] of Object.entries(status)) {
    if (paused.has(id) || !NODE[id].available) continue;
    if (s === 'developing') add({ node: id, mode: 'new', pTarget: NEW_P, priority: 0.6 + 0.1 * bandIndex(NODE[id].band) });
    if (s === 'frontier') add({ node: id, mode: 'new', pTarget: NEW_P, priority: 0.4 + CLIMB * bandIndex(NODE[id].band) });
  }
  // Unlock value: a frontier skill that is all that stands between her and a skill at a
  // higher band ranks as that higher skill would. Otherwise an easy gateway (bold words
  // and captions at T2, say) can wait for weeks while a strong reader's climb to charts
  // at T4 and beyond is held shut behind it.
  // Counted only up to the next band she is climbing to, so a gateway for a far band
  // doesn't pull a reader off her climb early on.
  const nextBand = reachedBand(state.progress, state.estimates, bank, now) + 1;
  for (const [id, need] of gatewayBands(status, state, bank, now)) {
    if (paused.has(id)) continue;
    add({ node: id, mode: 'new', pTarget: NEW_P, priority: 0.4 + CLIMB * Math.min(need, nextBand) });
  }
  // Beside, not instead of, the node's own candidate: a probe the node isn't ready for mustn't hide it.
  const probe = probeNode(state, bank, now);
  const probes: Candidate[] = probe && !paused.has(probe) ? [{ node: probe, mode: 'new', pTarget: 0.85, priority: PROBE_PRIORITY, probe: true }] : [];
  return [...out.values(), ...probes];
}

/**
 * For each frontier skill that gates a locked skill with questions (through skills
 * without questions yet, or themselves locked), the highest band it unlocks.
 */
function gatewayBands(status: Record<string, Status>, state: LearnerState, bank: Bank, now: number) {
  const out = new Map<string, number>();
  const walk = (id: string, band: number, seen: Set<string>) => {
    if (seen.has(id)) return;
    seen.add(id);
    for (const q of gates(NODE[id])) {
      const n = NODE[q.id];
      if (!n || satisfied(q.id, state.progress, state.estimates, bank, now)) continue;
      // A frontier gate is what to work on; a locked one is itself held back, so look further down.
      const open = status[q.id] === 'frontier' || status[q.id] === 'developing';
      if (n.available && open) out.set(q.id, Math.max(out.get(q.id) ?? 0, band));
      else walk(q.id, band, seen);
    }
  };
  for (const [id, st] of Object.entries(status)) if (st === 'locked' && NODE[id].available) walk(id, bandIndex(NODE[id].band), new Set());
  return out;
}

/**
 * A probe's second look: with only a few tries on the level node (an early miss can
 * sink its estimate), predict from what its prerequisites say now, as if unseen, so a
 * day of strong work below can earn the band another probe. The same goes for a
 * gating prerequisite at the probe's own band with only a few tries (one unlucky miss
 * there would otherwise hold the whole band shut through its prior).
 */
function probeSecondLook(state: LearnerState, item: Item, node: string, now: number) {
  const few = (id: string) => (state.progress[id]?.attemptsTarget ?? 0) <= SECOND_LOOK_TRIES;
  if (!few(node)) return 0;
  const drop = new Set([node, ...NODE[node].prereqs.filter((q) => NODE[q.id]?.band === NODE[node].band && few(q.id)).map((q) => q.id)]);
  const rest = Object.fromEntries(Object.entries(state.estimates).filter(([id]) => !drop.has(id)));
  return predict(rest, item, now);
}

/** The level node to probe now: at the band above the highest she has reached, if not yet open and not probed today. */
export function probeNode(state: LearnerState, bank: Bank, now: number): string | undefined {
  const next = reachedBand(state.progress, state.estimates, bank, now) + 1;
  if (next >= BANDS.length) return undefined;
  const id = levelNode(BANDS[next]);
  const p = state.progress[id];
  if (!NODE[id]?.available) return undefined;
  // As for opening any skill above T0 (srs.ts statuses): literal understanding on the band below first.
  if (next > 0 && !satisfied(levelNode(BANDS[next - 1]), state.progress, state.estimates, bank, now)) return undefined;
  if (p?.probedAt !== undefined && now - p.probedAt < DAY) {
    // After a miss, no clock: try again as soon as the evidence since the miss says so,
    // PROBE_RETRY_AFTER more answers with at least RETRY_ACCURACY of them right. A reader
    // who keeps passing never waits; one who is struggling isn't probed again on luck.
    const since = Object.values(state.history).filter((t0) => t0 > p.probedAt!).length;
    const recent = (state.recent ?? []).slice(-Math.min(since, 40));
    const right = recent.filter(Boolean).length / Math.max(1, recent.length);
    if (since < PROBE_RETRY_AFTER || right < RETRY_ACCURACY) return undefined;
  }
  if (satisfied(id, state.progress, state.estimates, bank, now)) return undefined;
  return id;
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
  const shift = easing(ctx);
  // Relaxed, or a session heading under target: skills she has developed are on offer as
  // extra practice too (not a review pass unless due), so raised targets can actually be met.
  if (relaxed || shift >= STRUGGLING) {
    for (const [id, s] of Object.entries(status)) {
      if ((s === 'reviewing' || s === 'confirmed') && !cands.some((c) => c.node === id)) cands.push({ node: id, mode: 'review', pTarget: REVIEW_P, priority: relaxed ? 0 : LEAN_ON_REVIEWS });
    }
  }
  if (!cands.length) return undefined;
  const due = new Set(dueReviews(state.progress, now));
  const recent = ctx.strands.slice(-2);
  const sameStrandRun = (strand: string) => recent.length === 2 && recent.every((s) => s === strand);
  // Nor the same skill three times running, even for remediation: a due review or new
  // work gets a turn, and remediation picks up again after it.
  const lastTargets = (ctx.targets ?? []).slice(-2);
  const sameTargetRun = (target: string) => lastTargets.length === 2 && lastTargets.every((t) => t === target);
  const seenOriginals = new Set(
    Object.keys(state.history).map((id) => bank.passages.get(bank.byId.get(id)?.passageId ?? '')?.originalId),
  );
  const passageSeen = (passageId: string) => seenOriginals.has(bank.passages.get(passageId)?.originalId);
  // Answers since a time, from the history of when each item was last answered.
  const times = Object.values(state.history).sort((a, b) => a - b);
  const answersSince = (t: number) => {
    let lo = 0;
    let hi = times.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (times[mid] <= t) lo = mid + 1;
      else hi = mid;
    }
    return times.length - lo;
  };
  // Reading load grows gradually: the longest of her last few passages.
  const recentWords = (() => {
    // The last RECENT_PASSAGES distinct passages (a passage's questions count once).
    const seen: number[] = [];
    const passages = new Set<string>();
    for (const [id] of Object.entries(state.history).sort((a, b) => b[1] - a[1])) {
      if (passages.size >= RECENT_PASSAGES) break;
      const pid = bank.byId.get(id)?.passageId;
      const w = pid ? bank.passages.get(pid)?.words : undefined;
      if (!pid || w === undefined || passages.has(pid)) continue;
      passages.add(pid);
      seen.push(w);
    }
    return seen.length ? Math.max(...seen) : undefined;
  })();
  const lengthRatio = (item: Item) => (recentWords ? (bank.passages.get(item.passageId)?.words ?? 0) / recentWords : 1);
  const sourceOf = (item: Item): Source | undefined => {
    if (ctx.served.has(item.id)) return undefined;
    if (item.origin !== 'mined' && item.origin !== 'data') return fresh(item, state, ctx, now) ? 'ai' : undefined;
    const last = state.history[item.id];
    if (last === undefined) return 'fresh';
    return now - last >= FORGET_DAYS * DAY && answersSince(last) >= FORGET_ANSWERS ? 'repeat' : undefined;
  };

  let best: { item: Item; cand: Candidate; score: number; p: number; source: Source } | undefined;
  for (const c of cands) {
    // Which skill to practise is chosen by learning value alone; preferring real
    // texts only decides between items of the same skill (it must not pull her
    // back to an easier skill just because it has a real text).
    let nodeBest: { item: Item; score: number; rank: number; p: number; source: Source } | undefined;
    // While a skill is still uncertain, a slightly harder item tells us more, so a
    // strong reader places quickly; the target settles at 0.80 as the estimate firms up.
    const placing = c.mode === 'new' ? PLACEMENT_DROP * Math.max(0, Math.min(1, (estimate(state.estimates, c.node, now).variance - 0.8) / 2)) : 0;
    const pT = adjustTarget(c.pTarget, shift, placing);
    const pool = bank.byTarget.get(c.node) ?? [];
    // The length cap smooths the climb without closing a skill: when every item a skill
    // could serve now is over it, its shortest stays allowed up to LENGTH_FALLBACK times
    // her recent longest (a bigger single step, still bounded).
    const shortest = Math.min(...pool.filter((i) => sourceOf(i)).map((i) => bank.passages.get(i.passageId)?.words ?? Infinity));
    for (const item of pool) {
      const source = sourceOf(item);
      if (!source) continue;
      // Smoothness by what the question demands, not by band: new work moves at most
      // MAX_STEP_B in difficulty from the last new-work question (up or down).
      if (c.mode !== 'review' && ctx.lastNewB !== undefined && Math.abs(item.b - ctx.lastNewB) > MAX_STEP_B) continue;
      // Nor in length: at most LENGTH_STEP times her recent passages (the relaxed pass only prefers shorter).
      const words = bank.passages.get(item.passageId)?.words ?? 0;
      const tooLong = lengthRatio(item) > LENGTH_STEP && (words > shortest || lengthRatio(item) > LENGTH_FALLBACK);
      if (tooLong && !relaxed) continue;
      // A probe goes by the better of its own estimate and its prerequisites' (see probeSecondLook).
      const own = predict(state.estimates, item, now);
      const p = c.probe ? Math.max(own, probeSecondLook(state, item, c.node, now)) : own;
      if (c.probe ? p < PROBE_P : c.mode === 'new' && p < (relaxed ? 0.35 : 0.55)) continue;
      // Remediation is meant to be easy: never below the new-work floor in the strict pass.
      if (c.mode === 'remediation' && !relaxed && p < 0.55) continue;
      let score = c.priority - 8 * Math.abs(p - pT);
      // Repetition compression: other due reviews this item also covers.
      score += 0.5 * (item.skills.filter((t) => t.role === 'component' && t.weight >= STRONG_WEIGHT && due.has(t.node)).length + item.encompasses.filter((id) => due.has(id)).length);
      // A due review is a short check and isn't held back much by a strand run.
      if (sameStrandRun(item.strand)) score -= c.mode === 'review' ? 0.5 : 2;
      if (sameTargetRun(item.target)) score -= SAME_SKILL_RUN;
      if (c.mode === 'review' && passageSeen(item.passageId)) score -= 0.3;
      if (tooLong) score -= 2 * (lengthRatio(item) - LENGTH_STEP);
      // Within the cap, new work leans a little toward longer passages, so reading load
      // keeps growing toward the next band's texts.
      else if (c.mode === 'new') score += LENGTH_PULL * Math.min(1, lengthRatio(item) / LENGTH_STEP);
      // Within a skill, the source order comes first (fresh real, then forgotten real,
      // then AI-written); among repeats, the one seen longest ago.
      const rank = score + (source === 'repeat' ? 1e-6 * (now - state.history[item.id]) / DAY : 0);
      if (!nodeBest || SOURCE_ORDER[source] < SOURCE_ORDER[nodeBest.source] || (source === nodeBest.source && rank > nodeBest.rank)) nodeBest = { item, score, rank, p, source };
    }
    if (nodeBest && (!best || nodeBest.score > best.score)) best = { item: nodeBest.item, cand: c, score: nodeBest.score, p: nodeBest.p, source: nodeBest.source };
  }
  if (!best) return undefined;

  // Fill the passage with up to two more questions on other skills she can work on.
  const planned: Planned[] = [{ itemId: best.item.id, mode: best.cand.mode, predicted: best.p, source: best.source, ...(best.cand.probe ? { probe: true } : {}) }];
  const used = new Set([best.item.target]);
  // New work after this block is measured from this question's difficulty when it is new work.
  // (Remediation and review don't move it: the step rule is between new-work questions.)
  let newB = best.cand.mode === 'new' ? best.item.b : ctx.lastNewB;
  const candByNode = new Map(cands.filter((c) => !c.probe).map((c) => [c.node, c]));
  const companions = (bank.byPassage.get(best.item.passageId) ?? [])
    .filter((i) => !used.has(i.target) && sourceOf(i) !== undefined)
    .map((i) => {
      const c = candByNode.get(i.target);
      const s: Status | undefined = status[i.target];
      const p = predict(state.estimates, i, now);
      const pT = Math.min(0.95, (c?.pTarget ?? NEW_P) + shift);
      // Companions are new work or review like any other question: new work keeps the step rule.
      const ok = c ? p >= 0.6 : (s === 'reviewing' || s === 'confirmed') && p >= 0.75;
      return { i, c, p, ok, score: (c?.priority ?? 0) - 8 * Math.abs(p - pT) };
    })
    .filter((x) => x.ok)
    .sort((a, b) => b.score - a.score);
  for (const x of companions) {
    if (planned.length >= MAX_PER_PASSAGE) break;
    if (used.has(x.i.target)) continue;
    // New-work companions keep the step rule, measured from the question before them.
    const isNew = !!x.c && x.c.mode !== 'review';
    if (isNew && newB !== undefined && Math.abs(x.i.b - newB) > MAX_STEP_B) continue;
    used.add(x.i.target);
    planned.push({ itemId: x.i.id, mode: x.c?.mode ?? 'review', predicted: x.p, source: sourceOf(x.i) });
    if (isNew) newB = x.i.b;
  }
  return { passageId: best.item.passageId, items: planned };
}
