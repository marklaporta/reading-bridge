// Spaced repetition over graph nodes. A node goes locked -> frontier -> developing
// -> reviewing -> confirmed:
// - frontier: every prerequisite is satisfied: developed, or tested out (enough
//   evidence, below).
// - enough evidence: at least 5 right answers on at least 2 passages, counting items
//   where the node is the target or a component with weight >= 0.5, and the cautious
//   estimate of success on its standard item (one standard deviation down) >= 0.75.
//   A few right answers in a row is weak evidence with four choices (a guesser gets
//   2 in a row 1 time in 16), so nothing changes status on less.
// - developed (reviewing): enough evidence and predicted success >= 0.9.
// - reviews at about 1 day, then the interval grows about 2.3x, scaled by the node's
//   learning speed and by how early or late the review came. A miss halves the
//   interval; two misses in a row send the node back to developing, and bring the
//   developed skills gated on it up for review sooner.
// - confirmed: passed a review about a day after the last one and another about a
//   week after, with no missed review since.
// - a review counts as passed only when it is due (or nearly: within the last quarter
//   of its interval); a right answer before then is practice, not a pass. A miss counts
//   against a component's review only when it takes most of the blame.
// - a placement probe (see scheduler.ts) passed on a band's level node satisfies it at
//   once, which opens the band.
// An item's encompassed nodes (the same skill on an easier text) take a right answer as
// a review when due. Low-weight components give implicit review credit; a node that learns slowly
// (speed < 1) only accepts reviews where it is the target.
import { BANDS, bandIndex, DEPENDENTS, gates, levelNode, NODE, NODES } from '../graph/graph';
import type { Bank, Item } from './items';
import { standardP, standardPLow, type Estimates } from './model';

/** 'skipped': a skill with no questions yet whose prerequisites are met. It never blocks
 *  what comes after it, but it is never developed or confirmed and earns nothing. */
export type Status = 'locked' | 'frontier' | 'developing' | 'reviewing' | 'confirmed' | 'skipped';
/** Stored status: 'seen' means only met as a component so far. */
export type StoredStatus = 'seen' | 'developing' | 'reviewing' | 'confirmed';

export interface NodeProgress {
  status: StoredStatus;
  firstSeenAt: number;
  lastPracticed: number;
  /** Right answers counted toward developed, and the passages they came from. */
  correct: number;
  passages: string[];
  attemptsTarget: number;
  seenTarget: number;
  seenComponent: number;
  /** Review schedule (reviewing and confirmed). */
  intervalDays: number;
  due: number;
  lastReviewAt: number;
  /** Days between reviews that were passed. */
  passedGaps: number[];
  consecutiveMisses: number;
  implicitCredit: number;
  /** Learning speed: above 1 learns and remembers faster than typical. */
  speed: number;
  developedAt?: number;
  confirmedAt?: number;
  /** When a placement probe last asked this node, and whether one was passed. */
  probedAt?: number;
  probePassed?: boolean;
  /** Her last few answers with this node as the target, newest last. */
  recentTarget?: boolean[];
  /** Developed by placement (a right answer on the same skill at a harder band), not by practice here. */
  placedAt?: number;
  /** The item whose right answer placed it. */
  placedBy?: string;
}

export const DAY = 86_400_000;
export const DEVELOPED_P = 0.9;
export const TESTED_OUT_P = 0.85;
export const STRONG_WEIGHT = 0.5;
const GROWTH = 2.3;
/** Placement reaches at most this many bands down the same skill per right answer. */
export const PLACE_DEPTH = 3;
/** Placement only where the model already expects it: predicted success on the node's standard item. */
export const PLACE_P = TESTED_OUT_P;
/** A passed probe counts for this long, and not after 2 misses in her last 3 tries at the skill. */
export const PROBE_DECAY_DAYS = 14;
const probeHolds = (p: NodeProgress, now: number) =>
  !!p.probePassed && p.probedAt !== undefined && now - p.probedAt < PROBE_DECAY_DAYS * DAY && (p.recentTarget ?? []).slice(-3).filter((r) => !r).length < 2;
/** Evidence needed before a skill counts as developed or tested out (see the top). */
export const EVIDENCE = { correct: 5, passages: 2, lowP: 0.75 };
/**
 * The evidence a skill can actually ask for: a skill with fewer questions than
 * EVIDENCE.correct needs as many right as it has (on at least 2 passages), so a thin
 * skill can't trap a reader who gets everything right. (One with every question on a
 * single passage is closed by the bank instead: see items.ts.)
 */
const needs = new WeakMap<Bank, Map<string, { correct: number; passages: number }>>();
export function evidenceNeed(bank: Bank, id: string) {
  let m = needs.get(bank);
  if (!m) needs.set(bank, (m = new Map()));
  let need = m.get(id);
  if (!need) {
    const items = bank.byTarget.get(id) ?? [];
    need = { correct: Math.max(1, Math.min(EVIDENCE.correct, items.length)), passages: Math.max(1, Math.min(EVIDENCE.passages, new Set(items.map((i) => i.passageId)).size)) };
    m.set(id, need);
  }
  return need;
}
const enoughAnswers = (p: NodeProgress, bank: Bank, id: string) => {
  const need = evidenceNeed(bank, id);
  return p.correct >= need.correct && p.passages.length >= need.passages;
};
const enoughEvidence = (p: NodeProgress, estimates: Estimates, id: string, b: number, now: number, bank: Bank) =>
  enoughAnswers(p, bank, id) && standardPLow(estimates, id, b, now) >= EVIDENCE.lowP;
/** How early in its interval a review may come and still count as passed. */
const EARLY = 0.25;
/** A component takes a miss against its review only with at least this share of the blame. */
const MISS_SHARE = 0.5;

/** Whether a review of this node is due now, or nearly. */
const reviewDue = (p: NodeProgress, now: number) => now >= p.due - EARLY * p.intervalDays * DAY;

export type ProgressMap = Record<string, NodeProgress>;

function fresh(now: number): NodeProgress {
  return {
    status: 'seen',
    firstSeenAt: now,
    lastPracticed: now,
    correct: 0,
    passages: [],
    attemptsTarget: 0,
    seenTarget: 0,
    seenComponent: 0,
    intervalDays: 0,
    due: 0,
    lastReviewAt: 0,
    passedGaps: [],
    consecutiveMisses: 0,
    implicitCredit: 0,
    speed: 1,
  };
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export interface SrsEvents {
  started: string[];
  developed: string[];
  confirmed: string[];
  lapsed: string[];
}

export const noEvents = (): SrsEvents => ({ started: [], developed: [], confirmed: [], lapsed: [] });

function passReview(p: NodeProgress, id: string, now: number, events: SrsEvents) {
  const gap = (now - p.lastReviewAt) / DAY;
  const timing = clamp(gap / Math.max(1, p.intervalDays), 0.5, 1.5);
  p.passedGaps = [...p.passedGaps, +gap.toFixed(2)];
  p.intervalDays = Math.max(1, p.intervalDays * GROWTH * p.speed * timing);
  p.lastReviewAt = now;
  p.due = now + p.intervalDays * DAY;
  p.consecutiveMisses = 0;
  p.implicitCredit = 0;
  p.speed = Math.min(2, p.speed * 1.05);
  if (p.status === 'reviewing' && p.passedGaps.some((g) => g >= 0.8) && p.passedGaps.some((g) => g >= 6)) {
    p.status = 'confirmed';
    p.confirmedAt = now;
    events.confirmed.push(id);
  }
}

/**
 * Apply one answer to the review schedule of every skill the item tags. `estimates`
 * are the ones after the model update.
 */
export function applyAnswer(
  progress: ProgressMap,
  item: Item,
  correct: boolean,
  now: number,
  estimates: Estimates,
  bank: Bank,
  probe = false,
  /** Each tag's share of the blame for a miss (model.ts); without it every strong tag takes the miss. */
  blame?: Record<string, number>,
): { progress: ProgressMap; events: SrsEvents } {
  const out = { ...progress };
  const events = noEvents();
  for (const t of item.skills) {
    const isTarget = t.role === 'target';
    const strong = isTarget || t.weight >= STRONG_WEIGHT;
    const prev = out[t.node];
    if (!prev && !strong) continue;
    const p: NodeProgress = prev ? { ...prev, passages: [...prev.passages], passedGaps: [...prev.passedGaps] } : fresh(now);
    if (isTarget && probe) {
      p.probedAt = now;
      if (correct) p.probePassed = true;
    }
    if (isTarget) {
      p.seenTarget++;
      p.recentTarget = [...(p.recentTarget ?? []), correct].slice(-5);
      if (p.status === 'seen') {
        p.status = 'developing';
        events.started.push(t.node);
      }
    } else p.seenComponent++;
    p.lastPracticed = now;

    if (p.status === 'seen' || p.status === 'developing') {
      if (isTarget) p.attemptsTarget++;
      if (correct && strong) {
        p.correct++;
        if (!p.passages.includes(item.passageId)) p.passages.push(item.passageId);
      }
      const sb = bank.standardB.get(t.node) ?? t.b;
      if (standardP(estimates, t.node, sb, now) >= DEVELOPED_P && enoughEvidence(p, estimates, t.node, sb, now, bank)) {
        if (p.status === 'seen') events.started.push(t.node);
        p.status = 'reviewing';
        p.developedAt = now;
        // 1.5 when developed in the fewest tries the evidence rule allows, 1 at half again as many.
        p.speed = clamp((1.5 * EVIDENCE.correct) / Math.max(1, p.attemptsTarget), 0.5, 1.5);
        p.intervalDays = 1;
        p.lastReviewAt = now;
        p.due = now + DAY;
        events.developed.push(t.node);
      }
    } else {
      // Reviewing or confirmed.
      const gapDays = (now - p.lastReviewAt) / DAY;
      const counts = strong && (isTarget || p.speed >= 1);
      // A miss counts against a review when this node is the target, or most likely the cause.
      if (!correct && strong && (isTarget || !blame || (blame[t.node] ?? 0) >= MISS_SHARE)) {
        p.consecutiveMisses++;
        p.speed = Math.max(0.5, p.speed * 0.85);
        p.intervalDays = Math.max(1, p.intervalDays * 0.5);
        // Retention is shown again from here: gaps passed before a miss don't count toward confirmed.
        p.passedGaps = [];
        p.due = now + p.intervalDays * DAY;
        if (p.consecutiveMisses >= 2) {
          p.status = 'developing';
          p.correct = 0;
          p.passages = [];
          p.attemptsTarget = 0;
          p.consecutiveMisses = 0;
          p.probePassed = false;
          events.lapsed.push(t.node);
        }
      } else if (correct && gapDays >= 0.5 && reviewDue(p, now)) {
        if (counts) passReview(p, t.node, now, events);
        else if (!strong && p.speed >= 1) {
          p.implicitCredit += t.weight;
          if (p.implicitCredit >= 1) passReview(p, t.node, now, events);
        }
      } else if (correct) p.consecutiveMisses = 0;
    }
    out[t.node] = p;
  }
  // Penalties flow up: when a skill lapses, the developed skills locked behind it come
  // up for review sooner (their interval cut by half the link's weight), one step only.
  for (const id of events.lapsed) {
    for (const d of DEPENDENTS[id] ?? []) {
      const link = NODE[d].prereqs.find((q) => q.id === id && q.gate);
      const prev = out[d];
      if (!link || !prev || (prev.status !== 'reviewing' && prev.status !== 'confirmed') || item.skills.some((t) => t.node === d)) continue;
      const intervalDays = Math.max(1, prev.intervalDays * (1 - 0.5 * link.weight));
      out[d] = { ...prev, intervalDays, due: Math.min(prev.due, prev.lastReviewAt + intervalDays * DAY) };
    }
  }
  // Placement (as Math Academy's encompassings): a right answer on a skill at a harder
  // band shows the same skill on easier texts is there. Below developed, those easier
  // nodes are marked developed (placed) with a first review in about a day; they are
  // confirmed only by spaced reviews, and lapse like any other. Same strand step only,
  // down through full-weight band links, at most PLACE_DEPTH bands, and only once the
  // harder skill itself has enough right answers to go on (EVIDENCE).
  const placer = out[item.target];
  if (correct && placer && (placer.status === 'reviewing' || placer.status === 'confirmed' || enoughAnswers(placer, bank, item.target))) {
    let at = item.target;
    for (let depth = 0; depth < PLACE_DEPTH; depth++) {
      const down = NODE[at]?.prereqs.find((q) => q.kind === 'band' && q.weight >= 1);
      if (!down) break;
      at = down.id;
      const lower = NODE[at];
      if (!lower?.available) continue;
      const prev = out[at];
      if (prev && (prev.status === 'reviewing' || prev.status === 'confirmed')) continue;
      // Only where the model already expects her to have it (the tested-out bar).
      if (standardP(estimates, at, bank.standardB.get(at) ?? 0, now) < PLACE_P) continue;
      const p: NodeProgress = prev ? { ...prev, passages: [...prev.passages], passedGaps: [...prev.passedGaps] } : fresh(now);
      if (!prev) events.started.push(at);
      p.status = 'reviewing';
      p.developedAt = now;
      p.placedAt = now;
      p.placedBy = item.id;
      p.speed = Math.max(1, p.speed);
      p.intervalDays = 1;
      p.lastReviewAt = now;
      p.due = now + DAY;
      p.consecutiveMisses = 0;
      out[at] = p;
      events.developed.push(at);
    }
  }
  // The same skill on an easier text: a right answer is its review when due (full
  // credit, as Math Academy's encompassings); a miss isn't held against it. Slow
  // learners (speed < 1) get explicit reviews instead.
  if (correct) {
    // The whole chain down the same skill, as for placement (PLACE_DEPTH bands), so a
    // reader working well above a skill isn't kept on explicit reviews of it.
    const chain = new Set(item.encompasses ?? []);
    for (let at = item.target, d = 0; d < PLACE_DEPTH; d++) {
      const down = NODE[at]?.prereqs.find((q) => q.kind === 'band' && q.weight >= 1);
      if (!down) break;
      at = down.id;
      if (NODE[at]?.available) chain.add(at);
    }
    for (const id of chain) {
      const prev = out[id];
      if (!prev || (prev.status !== 'reviewing' && prev.status !== 'confirmed') || prev.speed < 1) continue;
      if ((now - prev.lastReviewAt) / DAY < 0.5 || !reviewDue(prev, now)) continue;
      const p = { ...prev, passages: [...prev.passages], passedGaps: [...prev.passedGaps] };
      passReview(p, id, now, events);
      out[id] = p;
    }
  }
  return { progress: out, events };
}

/**
 * The version of the rules a skill's status was earned under. 1: anything before the
 * evidence rule (1 right to test out, then 3 right; placement on 1 right). 2: 5 right
 * on 2 passages (or what a thin skill has), placement only from a skill with that.
 * 3: the one-sentence ladder at T0; literal understanding at T0 is earned through it.
 */
export const RULES_VERSION = 3;

/**
 * Re-apply the current rules to statuses saved under older ones: a skill marked
 * developed (reviewing or confirmed) without the right answers the current rules ask
 * for goes back to developing, keeping its counts, so a few more right answers bring
 * it back; one placed by a harder skill stays only if that skill has its evidence now.
 * Estimates are left alone. Returns the nodes that went back.
 */
export function reapplyRules(progress: ProgressMap, bank: Bank): { progress: ProgressMap; demoted: string[] } {
  const out: ProgressMap = {};
  const demoted: string[] = [];
  const holds = (id: string, p: NodeProgress | undefined) => !!p && enoughAnswers(p, bank, id);
  for (const [id, p] of Object.entries(progress)) {
    // A skill with no questions now (literal understanding at T0, since the ladder) holds
    // no status of its own: it stands for the skills under it.
    if (NODE[id] && !NODE[id].available) {
      demoted.push(id);
      continue;
    }
    if (p.status !== 'reviewing' && p.status !== 'confirmed') {
      out[id] = p;
      continue;
    }
    const placer = p.placedBy ? bank.byId.get(p.placedBy)?.target : undefined;
    const placerP = placer ? progress[placer] : undefined;
    const keep = p.placedAt !== undefined ? !!placer && holds(placer, placerP) : holds(id, p);
    if (keep) {
      out[id] = p;
      continue;
    }
    const { developedAt: _d, confirmedAt: _c, placedAt: _p, placedBy: _b, ...rest } = p;
    out[id] = { ...rest, status: 'developing', intervalDays: 0, due: 0, passedGaps: [], consecutiveMisses: 0, implicitCredit: 0, probePassed: false };
    demoted.push(id);
  }
  return { progress: out, demoted };
}

/** Whether a prerequisite no longer holds a node back. */
export function satisfied(id: string, progress: ProgressMap, estimates: Estimates, bank: Bank, now: number, depth = 0): boolean {
  const n = NODE[id];
  if (!n || depth > 10) return true;
  const p = progress[id];
  if (p && (p.status === 'reviewing' || p.status === 'confirmed')) return true;
  if (!n.available) return gates(n).every((q) => satisfied(q.id, progress, estimates, bank, now, depth + 1));
  // A passed placement probe skips ahead, but only on enough right answers.
  if (p && probeHolds(p, now) && enoughAnswers(p, bank, id)) return true;
  return !!p && enoughEvidence(p, estimates, id, bank.standardB.get(id)!, now, bank);
}

/** Highest band index among satisfied nodes with items (-1 if none). */
export function reachedBand(progress: ProgressMap, estimates: Estimates, bank: Bank, now: number) {
  let best = -1;
  for (const id of Object.keys(progress)) {
    const n = NODE[id];
    if (n?.available && bandIndex(n.band) > best && satisfied(id, progress, estimates, bank, now)) best = bandIndex(n.band);
  }
  return best;
}

/** Status of every node, for scheduling and the skill map. */
export function statuses(progress: ProgressMap, estimates: Estimates, bank: Bank, now: number): Record<string, Status> {
  const out: Record<string, Status> = {};
  for (const n of NODES) {
    const p = progress[n.id];
    if (p && p.status !== 'seen') {
      out[n.id] = p.status;
      continue;
    }
    // No band ceiling: a skill opens when what it needs is there, whatever the band,
    // and above T0 once she has shown literal understanding on the band below (some
    // skills start at a higher band with no gate of their own).
    const bi = bandIndex(n.band);
    const below = bi > 0 ? levelNode(BANDS[bi - 1]) : undefined;
    const open = n.available && gates(n).every((q) => satisfied(q.id, progress, estimates, bank, now)) && (!below || satisfied(below, progress, estimates, bank, now));
    out[n.id] = open ? 'frontier' : !n.available && gates(n).every((q) => satisfied(q.id, progress, estimates, bank, now)) ? 'skipped' : 'locked';
  }
  return out;
}

/** Skills passed over because they have no questions yet (see 'skipped'): the bypass list. */
export function bypassedSkills(progress: ProgressMap, estimates: Estimates, bank: Bank, now: number) {
  return Object.entries(statuses(progress, estimates, bank, now))
    .filter(([, s]) => s === 'skipped')
    .map(([id]) => id);
}

export function dueReviews(progress: ProgressMap, now: number) {
  return Object.entries(progress)
    .filter(([, p]) => (p.status === 'reviewing' || p.status === 'confirmed') && p.due <= now)
    .map(([id]) => id);
}

export function dueBy(progress: ProgressMap, time: number) {
  return dueReviews(progress, time).length;
}

/** Highest band she has worked on as a target (index), for the reading level bar. */
export function highestBandWorked(progress: ProgressMap) {
  let best = 0;
  for (const [id, p] of Object.entries(progress)) if (p.seenTarget > 0 && NODE[id]) best = Math.max(best, bandIndex(NODE[id].band));
  return BANDS[best];
}

