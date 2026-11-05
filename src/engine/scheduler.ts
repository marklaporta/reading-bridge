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
import { BANDS, bandIndex, embedded, gates, levelNode, NODE, stepsBack, T2_BRIDGE } from '../graph/graph';
import type { Bank, Item } from './items';
import type { Tier } from './tiers';
import type { LearnerState } from './learner';
import { estimate, predict } from './model';
import { pausedNodes, remediationTargets } from './remediation';
import { bridgePracticeHeld, bridgePractised, DAY, FOUNDATION_MIN_RECORD, dueReviews, EMBED_FULL, gatesHeld, reachedBand, satisfied, STRONG_WEIGHT, statuses, type Status } from './srs';

export type Mode = 'new' | 'review' | 'remediation';

/**
 * Where a question came from, in the order a skill falls back when it runs out:
 * a real-text question she has never answered, a real-text one she answered long
 * enough ago to have forgotten it, then an AI-written passage (template or retelling).
 * Only when both planning passes run out, recently seen items return as practice.
 */
export type Source = 'fresh' | 'repeat' | 'ai' | 'practice';

export interface Planned {
  itemId: string;
  mode: Mode;
  predicted: number;
  /** A placement probe: a pass opens the next band. */
  probe?: boolean;
  /** Which fallback served it (for coverage; she sees no difference). */
  source?: Source;
  /** Catch-up work on a lagging strand: doesn't move the difficulty the step rule measures from. */
  catchUp?: boolean;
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
/** Ordinary real-text repeats wait this many days and FORGET_ANSWERS other answers. */
export const FORGET_DAYS = 14;
export const FORGET_ANSWERS = 50;
/** Last-resort practice still leaves two days between answers on the same item. */
export const PRACTICE_DAYS = 2;
const SOURCE_ORDER: Record<Source, number> = { fresh: 0, repeat: 1, ai: 2, practice: 3 };
export const NEW_P = 0.8;
export const REVIEW_P = 0.9;
const MAX_PER_PASSAGE = 3;
/** A topic may replace the winning skill's item only within this much learning score. */
export const TOPIC_PREFERENCE_WEIGHT = 0.1;
/** Frontier nodes on harder texts get a little priority, so a strong reader climbs fast. */
const CLIMB = 0.25;
/**
 * Strand balance. Every strand keeps roughly in step with her reading level (the highest
 * band where literal understanding is satisfied): a skill below it, in a strand she
 * hasn't developed that far, gets LAG_BOOST per band of lag (up to LAG_MAX bands).
 * Over her last SHARE_WINDOW answers, a strand running more than SHARE_SLACK above its
 * share of the open skills is pulled down in proportion; strategy is held to
 * STRATEGY_CAP of recent work until she reads at STRATEGY_FREE_BAND.
 */
export const LAG_BOOST = 0.6;
const LAG_MAX = 3;
/** Bands a strand may trail her reading level before it is boosted ("roughly in step"). */
export const LAG_GRACE = 1;
const SHARE_WINDOW = 40;
const SHARE_SLACK = 0.1;
const SHARE_PENALTY = 4;
export const STRATEGY_CAP = 0.15;
const STRATEGY_FREE_BAND = 5;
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
 * Priority of a due review: above ordinary new work (up to 2.15 at T7), below the
 * brief T2 bridge introduction (2.4), probes (2.5) and remediation (3).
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
const BRIDGE_PRIORITY = 2.4;

interface Candidate {
  node: string;
  mode: Mode;
  pTarget: number;
  priority: number;
  probe?: boolean;
  /** Boosted for lagging behind her reading level: may step down in difficulty by any amount. */
  catchUp?: boolean;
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

/** Shared by candidates, fallback reviews and passage companions: none may skip
 * literal understanding before bridge practice, or bridge practice before T3.
 */
function bridgeAllowed(id: string, state: LearnerState, bank: Bank, now: number) {
  if ((T2_BRIDGE as readonly string[]).includes(id)) return satisfied(levelNode('T2'), state.progress, state.estimates, bank, now);
  return NODE[id].band !== 'T3' || (bridgePractised(state.progress) && satisfied(levelNode('T2'), state.progress, state.estimates, bank, now));
}

export function candidates(state: LearnerState, bank: Bank, now: number, status = statuses(state.progress, state.estimates, bank, now)): Candidate[] {
  const out = new Map<string, Candidate>();
  const add = (c: Candidate) => {
    const prev = out.get(c.node);
    if (!prev || prev.priority < c.priority) out.set(c.node, c);
  };
  const paused = pausedNodes(state.remediation);
  for (const r of remediationTargets(state.remediation)) {
    // Not past a foundation she hasn't got: that foundation's own practice comes first.
    if (!NODE[r.node].foundational && !gatesHeld(r.node, state.progress, state.estimates, bank, now)) continue;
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
    // New work on a started skill waits while what it needs isn't held (a foundation slipped).
    // A foundational skill is pitched where she can show the bar it asks for (srs.ts), on
    // its easier items; everything else at the usual 80%.
    const pTarget = NODE[id].foundationBar ?? NEW_P;
    if (s === 'developing' && gatesHeld(id, state.progress, state.estimates, bank, now)) add({ node: id, mode: 'new', pTarget, priority: 0.6 + 0.1 * bandIndex(NODE[id].band) });
    if (s === 'frontier') add({ node: id, mode: 'new', pTarget, priority: 0.4 + CLIMB * bandIndex(NODE[id].band) });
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
    add({ node: id, mode: 'new', pTarget: NODE[id].foundationBar ?? NEW_P, priority: 0.4 + CLIMB * Math.min(need, nextBand) });
  }
  balanceStrands([...out.values()], state, bank, now, status);
  // Meet the short-text demands before unrelated T2 breadth. Stop the boost once
  // each has its practice; remediation and placement keep higher priorities.
  if (satisfied(levelNode('T2'), state.progress, state.estimates, bank, now) && !bridgePractised(state.progress)) {
    for (const id of T2_BRIDGE) {
      if (paused.has(id) || bridgePracticeHeld(id, state.progress)) continue;
      add({ node: id, mode: 'new', pTarget: NEW_P, priority: BRIDGE_PRIORITY });
    }
  }
  // Beside, not instead of, the node's own candidate: a probe the node isn't ready for mustn't hide it.
  const probe = probeNode(state, bank, now);
  const probes: Candidate[] = probe && !paused.has(probe) ? [{ node: probe, mode: 'new', pTarget: 0.85, priority: PROBE_PRIORITY, probe: true }] : [];
  // Apply the bridge rule to every route, including gateway boosts on started work,
  // remediation steps and saved reviews. Earlier-band gateway behavior stays intact.
  return [...out.values(), ...probes].filter((c) => bridgeAllowed(c.node, state, bank, now));
}

/** The highest band where literal understanding is satisfied (-1 before T0's). */
export function readingBand(state: LearnerState, bank: Bank, now: number) {
  let best = -1;
  for (let i = 0; i < BANDS.length; i++) if (satisfied(levelNode(BANDS[i]), state.progress, state.estimates, bank, now)) best = i;
  return best;
}

/** Strand balance on new-work candidates (see LAG_BOOST): lagging strands up, over-served ones down. */
function balanceStrands(cands: Candidate[], state: LearnerState, bank: Bank, now: number, status: Record<string, Status>) {
  const reading = readingBand(state, bank, now);
  // How far each strand is developed (highest band with a developed skill).
  const developed: Record<string, number> = {};
  for (const [id, p] of Object.entries(state.progress)) {
    if ((p.status !== 'reviewing' && p.status !== 'confirmed') || !NODE[id]) continue;
    developed[NODE[id].strand] = Math.max(developed[NODE[id].strand] ?? -1, bandIndex(NODE[id].band));
  }
  // Her recent work by strand, and each strand's share of the skills open to her now.
  const recent = Object.entries(state.history).sort((a, b) => b[1] - a[1]).slice(0, SHARE_WINDOW);
  const done: Record<string, number> = {};
  for (const [id] of recent) {
    const s = bank.byId.get(id)?.strand;
    if (s) done[s] = (done[s] ?? 0) + 1;
  }
  const open: Record<string, number> = {};
  let openAll = 0;
  for (const [id, s] of Object.entries(status))
    if ((s === 'frontier' || s === 'developing') && NODE[id].available) {
      open[NODE[id].strand] = (open[NODE[id].strand] ?? 0) + 1;
      openAll++;
    }
  // A lagging skill not open yet passes its lag to the open skills it waits on (as the
  // gateway rule passes on climb value), so a strand held behind another one (grammar
  // behind sentence skills) still moves.
  const lagOf = (id: string) => {
    const n = NODE[id];
    const lag = reading - bandIndex(n.band) - LAG_GRACE;
    return lag > 0 && (developed[n.strand] ?? -1) < reading - LAG_GRACE ? Math.min(lag, LAG_MAX) : 0;
  };
  const passed: Record<string, number> = {};
  const walk = (id: string, lag: number, seen: Set<string>) => {
    for (const g of gates(NODE[id])) {
      if (seen.has(g.id)) continue;
      seen.add(g.id);
      const gs = status[g.id];
      if ((gs === 'frontier' || gs === 'developing') && NODE[g.id].available) passed[g.id] = Math.max(passed[g.id] ?? 0, lag);
      else if (gs === 'locked' || !NODE[g.id].available) walk(g.id, lag, seen);
    }
  };
  for (const [id, s] of Object.entries(status)) if (s === 'locked' && NODE[id].available && lagOf(id) > 0) walk(id, lagOf(id), new Set());
  for (const c of cands) {
    if (c.mode !== 'new' || c.probe) continue;
    const n = NODE[c.node];
    const lag = Math.max(lagOf(c.node), passed[c.node] ?? 0);
    if (lag > 0) {
      c.priority += LAG_BOOST * lag;
      c.catchUp = true;
    }
    if (recent.length >= 10) {
      const share = (done[n.strand] ?? 0) / recent.length;
      const fair = openAll ? (open[n.strand] ?? 0) / openAll : 0;
      // Not the reading climb itself (literal understanding is the details strand).
      if (n.strand !== 'details' && share > fair + SHARE_SLACK) c.priority -= SHARE_PENALTY * (share - fair - SHARE_SLACK);
      if (n.strand === 'strategy' && reading < STRATEGY_FREE_BAND && share >= STRATEGY_CAP) c.priority -= 2;
    }
  }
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

/** A foundation she has answered enough on to show she is below its bar, and not yet developed. */
function foundationShort(state: LearnerState, id: string, bank: Bank, now: number) {
  const bar = NODE[id]?.foundationBar;
  const r = state.progress[id]?.record ?? [];
  if (bar === undefined || r.length < FOUNDATION_MIN_RECORD || satisfied(id, state.progress, state.estimates, bank, now)) return false;
  return r.filter(Boolean).length / r.length < bar;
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
  // Placement can test the next band's foundations, but first meet the new demands
  // on short text. Keep earlier-band placement behavior unchanged.
  if (next === 3 && !bridgePractised(state.progress)) return undefined;
  // A probe places a reader past work she hasn't met, but never past a foundation her own
  // answers say she hasn't got: one the level node builds on, still developing, with a
  // record of at least FOUNDATION_MIN_RECORD answers under its bar, comes first.
  for (const [dep] of embedded(id)) if (foundationShort(state, dep, bank, now)) return undefined;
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

/** Move through tiers on local evidence; review practice aims at hard items. */
export function preferredTier(state: LearnerState, target: string): Tier {
  const p = state.progress[target];
  if (p?.status === 'reviewing' || p?.status === 'confirmed') return 'hard';
  const right = (p?.recentTarget ?? []).filter(Boolean).length;
  return right >= 4 ? 'hard' : right >= 2 ? 'medium' : 'easy';
}

function tierPenalty(state: LearnerState, item: Item) {
  if (item.band !== 'T7' || !item.tier) return 0;
  const rank = { easy: 0, medium: 1, hard: 2 };
  return 1.2 * Math.abs(rank[item.tier] - rank[preferredTier(state, item.target)]);
}

function fresh(item: Item, state: LearnerState, ctx: SessionContext, now: number) {
  if (ctx.served.has(item.id)) return false;
  const last = state.history[item.id];
  return last === undefined || now - last >= NO_REPEAT_DAYS * DAY;
}

/** Plan the next passage, or undefined when nothing is left to ask. */
export function nextBlock(state: LearnerState, bank: Bank, ctx: SessionContext, now: number): Block | undefined {
  return plan(state, bank, ctx, now, 'strict') ?? plan(state, bank, ctx, now, 'relaxed') ?? plan(state, bank, ctx, now, 'practice');
}

/**
 * One planning pass. The relaxed pass runs only when the strict one finds nothing
 * (every fresh item too hard, or a node's items used up): it also offers extra
 * practice on developed skills and accepts harder items. The last pass keeps those
 * rules but allows recently seen items, oldest first, without acquisition credit.
 */
function plan(state: LearnerState, bank: Bank, ctx: SessionContext, now: number, pass: 'strict' | 'relaxed' | 'practice'): Block | undefined {
  const relaxed = pass !== 'strict';
  const practice = pass === 'practice';
  const status = statuses(state.progress, state.estimates, bank, now);
  const cands = candidates(state, bank, now, status);
  const shift = easing(ctx);
  // Relaxed, or a session heading under target: skills she has developed are on offer as
  // extra practice too (not a review pass unless due), so raised targets can actually be met.
  if (relaxed || shift >= STRUGGLING) {
    for (const [id, s] of Object.entries(status)) {
      if (!bridgeAllowed(id, state, bank, now)) continue;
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
    // The last RECENT_PASSAGES passage visits. Consecutive questions on one
    // passage count once, but returning to it after another text is a new visit.
    // Otherwise short word-study revisits keep an old long passage in this
    // window and can allow an abrupt jump back to long text.
    const seen: number[] = [];
    let lastPassage: string | undefined;
    for (const [id] of Object.entries(state.history).sort((a, b) => b[1] - a[1])) {
      if (seen.length >= RECENT_PASSAGES) break;
      const pid = bank.byId.get(id)?.passageId;
      const w = pid ? bank.passages.get(pid)?.words : undefined;
      if (!pid || w === undefined || pid === lastPassage) continue;
      lastPassage = pid;
      seen.push(w);
    }
    return seen.length ? Math.max(...seen) : undefined;
  })();
  const lengthRatio = (item: Item) => (recentWords ? (bank.passages.get(item.passageId)?.words ?? 0) / recentWords : 1);
  const sourceOf = (item: Item): Source | undefined => {
    if (ctx.served.has(item.id)) return undefined;
    const last = state.history[item.id];
    if (practice) return last !== undefined && now - last >= PRACTICE_DAYS * DAY ? 'practice' : undefined;
    if (item.origin !== 'mined' && item.origin !== 'data') return fresh(item, state, ctx, now) ? 'ai' : undefined;
    if (last === undefined) return 'fresh';
    return now - last >= FORGET_DAYS * DAY && answersSince(last) >= FORGET_ANSWERS ? 'repeat' : undefined;
  };
  // Last-resort practice chooses the oldest eligible item across skills, then learning value.
  const older = (a: Item, b: Item) => practice && state.history[a.id] !== state.history[b.id] ? state.history[a.id] < state.history[b.id] : undefined;

  type Choice = { item: Item; score: number; rank: number; p: number; source: Source };
  let best: { item: Item; cand: Candidate; score: number; p: number; source: Source; alternatives: Choice[] } | undefined;
  for (const c of cands) {
    // Which skill to practise is chosen by learning value alone; preferring real
    // texts only decides between items of the same skill (it must not pull her
    // back to an easier skill just because it has a real text).
    let nodeBest: Choice | undefined;
    const alternatives: Choice[] = [];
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
      // (Catch-up work on a lagging strand may step down any amount; never up more.)
      if (c.mode !== 'review' && ctx.lastNewB !== undefined && item.b - ctx.lastNewB > MAX_STEP_B) continue;
      if (c.mode !== 'review' && ctx.lastNewB !== undefined && ctx.lastNewB - item.b > MAX_STEP_B && !c.catchUp) continue;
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
      // Catch-up work on a lagging strand is often easier than her pitch (she reads above
      // it): being too easy costs it a quarter as much, being too hard the same.
      let score = c.priority - tierPenalty(state, item) - (c.catchUp && p > pT ? 2 : 8) * Math.abs(p - pT);
      // Repetition compression: other due reviews this item also covers.
      // That includes due skills the item embeds (graph.ts embedded): new work that builds on
      // a due skill reviews it, so it needn't be re-tested on its own.
      const covers = new Set([...item.skills.filter((t) => t.role === 'component' && t.weight >= STRONG_WEIGHT).map((t) => t.node), ...item.encompasses, ...[...embedded(item.target)].filter(([, w]) => w >= EMBED_FULL).map(([id]) => id)]);
      score += 0.5 * [...covers].filter((id) => due.has(id)).length;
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
      alternatives.push({ item, score, rank, p, source });
      if (!nodeBest || (older(item, nodeBest.item) ?? (SOURCE_ORDER[source] < SOURCE_ORDER[nodeBest.source] || (source === nodeBest.source && rank > nodeBest.rank)))) nodeBest = { item, score, rank, p, source };
    }
    if (nodeBest && (!best || (older(nodeBest.item, best.item) ?? nodeBest.score > best.score))) best = { item: nodeBest.item, cand: c, score: nodeBest.score, p: nodeBest.p, source: nodeBest.source, alternatives };
  }
  if (!best) return undefined;
  // Decide the skill with the original scores first. A theme cannot change that
  // decision, the source tier, or any eligibility/step rule above. Reviews and
  // remediation keep their original item. One-sentence foundations need identical
  // difficulty; longer texts allow only a tiny difference. Only unread passages get a boost.
  const topic = state.topicRun?.topic;
  if (topic && !practice && best.cand.mode === 'new') {
    const themed = best.alternatives.filter(x => x.source === best!.source && x.item.tier === best!.item.tier &&
      (x.item.band === 'T0' ? x.item.b === best!.item.b : Math.abs(x.item.b - best!.item.b) <= 0.05) &&
      best!.score - x.score <= TOPIC_PREFERENCE_WEIGHT && Math.abs(x.p - best!.p) <= 0.01 &&
      !passageSeen(x.item.passageId) && bank.passages.get(x.item.passageId)?.topics.includes(topic))
      .sort((a, b) => b.rank - a.rank)[0];
    if (themed) best = { ...best, ...themed };
  }

  // Fill the passage with up to two more questions on other skills she can work on.
  const planned: Planned[] = [{ itemId: best.item.id, mode: best.cand.mode, predicted: best.p, source: best.source, ...(best.cand.probe && !practice ? { probe: true } : {}), ...(best.cand.catchUp ? { catchUp: true } : {}) }];
  // Re-plan after each repeat so a passage companion cannot jump ahead of older items.
  if (practice) return { passageId: best.item.passageId, items: planned };
  const used = new Set([best.item.target]);
  // New work after this block is measured from this question's difficulty when it is new work.
  // (Remediation and review don't move it: the step rule is between new-work questions.)
  let newB = best.cand.mode === 'new' && !best.cand.catchUp ? best.item.b : ctx.lastNewB;
  const candByNode = new Map(cands.filter((c) => !c.probe).map((c) => [c.node, c]));
  const companions = (bank.byPassage.get(best.item.passageId) ?? [])
    .filter((i) => !used.has(i.target) && sourceOf(i) !== undefined && bridgeAllowed(i.target, state, bank, now))
    .map((i) => {
      const c = candByNode.get(i.target);
      const s: Status | undefined = status[i.target];
      const p = predict(state.estimates, i, now);
      const pT = Math.min(0.95, (c?.pTarget ?? NEW_P) + shift);
      // Companions are new work or review like any other question: new work keeps the step rule.
      const ok = c ? p >= 0.6 : (s === 'reviewing' || s === 'confirmed') && p >= 0.75;
      return { i, c, p, ok, score: (c?.priority ?? 0) - tierPenalty(state, i) - 8 * Math.abs(p - pT) };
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
