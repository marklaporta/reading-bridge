// Spaced repetition over graph nodes. A node goes locked -> frontier -> developing
// -> reviewing -> confirmed:
// - frontier: every prerequisite is satisfied: developed, or tested out (enough
//   evidence, below).
// - enough evidence (local, Mark: move on when the evidence supports it, confirm with
//   spaced reviews): at least 5 right answers on at least 2 passages, counting items
//   where the node is the target or a component with weight >= 0.5, and at least 75%
//   right in her last 10 such answers. A few right answers in a row is weak evidence
//   with four choices (a guesser gets 2 in a row 1 time in 16), so nothing changes
//   status on less. The model's estimate picks and pitches questions; it doesn't gate.
// - developed (reviewing): enough evidence.
// - reviews at about 1 day, then the interval grows about 2.3x, scaled by the node's
//   learning speed and by how early or late the review came. A failed review (a miss
//   when it is due) sends the node back to developing (2 right answers short), with a
//   first interval half the one it failed; a miss in practice halves the interval, two
//   in a row send it back. Either brings the developed skills gated on it up sooner.
// - embedded credit: an item tests its skills and, with decaying weight, everything
//   they rest on (graph.ts embedded). A right answer is a review of an embedded skill
//   when due, so a skill isn't re-tested while she does well on what builds on it.
// - confirmed: passed a review about a day after the last one and another about a
//   week after, with no missed review since.
// - a review counts as passed only when it is due (or nearly: within the last quarter
//   of its interval); a right answer before then is practice, not a pass. A miss counts
//   against a component's review only when it takes most of the blame.
// - a placement probe (see scheduler.ts) passed on a band's level node satisfies it at
//   once, which opens the band.
// - last-resort practice reviews developed skills without acquisition, placement or
//   bridge credit. Misses still count against the skill and its review schedule.
// An item's encompassed nodes (the same skill on an easier text) take a right answer as
// a review when due. Low-weight components give implicit review credit; a node that learns slowly
// (speed < 1) only accepts reviews where it is the target.
import { BANDS, bandIndex, DEPENDENTS, embedded, gates, levelNode, NODE, NODES, T2_BRIDGE } from '../graph/graph';
import type { Bank, Item } from './items';
import { needsHard } from './tiers';
import { standardP, type Estimates } from './model';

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
  /** Her last RECORD answers with this skill as the target or a strong component, newest last. */
  record?: boolean[];
  /** When items strongly embedding this (foundation) skill were last missed. */
  embedMisses?: number[];
  /** Developed by placement (a right answer on the same skill at a harder band), not by practice here. */
  placedAt?: number;
  /** The item whose right answer placed it. */
  placedBy?: string;
  /** Last three distinct hard target items; a spaced pass is at least half a day later and due. */
  hardRecord?: { itemId: string; correct: boolean; spaced: boolean }[];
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
/** Her own recent record on a skill (target or strong component): the last RECORD answers. */
export const RECORD = 10;
/** Advancing needs at least this share right in that record (Mark: local evidence, then reviews to confirm). */
export const RECORD_P = 0.75;
/**
 * Foundational skills (graph.ts FOUNDATIONAL): everything later embeds them, so they need
 * their own bar on her last answers, and two misses on items that embed one
 * strongly, within EMBED_MISS_WINDOW, count as a failed review of it.
 */
const foundational = (id: string) => !!NODE[id]?.foundational;
/** How many answers a foundation's record looks back over, and how many it needs at least. */
export const FOUNDATION_RECORD = 20;
export const FOUNDATION_MIN_RECORD = 5;
const EMBED_MISS_WINDOW = DAY;
/** A skill embedded in an item at this weight or more takes a right answer as a full review when due. */
export const EMBED_FULL = 0.7;
/** Evidence needed before a skill counts as developed or tested out (see the top). */
export const EVIDENCE = { correct: 5, passages: 2 };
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
/**
 * Local evidence for advancing: enough right answers on enough passages, and her recent
 * record on the skill at RECORD_P or better. (The model's estimate still picks and
 * pitches questions; it no longer holds a reader back once she shows the skill.)
 * Confirmation comes later, from spaced reviews.
 */
const enoughEvidence = (p: NodeProgress, bank: Bank, id: string) => {
  const r = p.record ?? [];
  if (!enoughAnswers(p, bank, id)) return false;
  const share = (xs: boolean[]) => xs.filter(Boolean).length / xs.length;
  // A foundation: its bar over her last 20 answers (at least 5), and over the last 10 too, so
  // a lucky run doesn't carry a reader who is right 60 or 70% of the time.
  // (Or as many answers as the skill has questions: a thin one can't trap her.)
  const bar = NODE[id]?.foundationBar;
  if (bar !== undefined) return r.length >= Math.min(FOUNDATION_MIN_RECORD, bank.byTarget.get(id)?.length ?? RECORD) && share(r) >= bar && share(r.slice(-RECORD)) >= bar;
  const last = r.slice(-RECORD);
  return last.length >= Math.min(RECORD, evidenceNeed(bank, id).correct) && share(last) >= RECORD_P;
};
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
  /** Reviews passed by a right answer on an item that embeds the skill (no explicit re-test). */
  reviewedImplicitly?: string[];
  /** Lapses of skills that had been confirmed. */
  lapsedConfirmed?: string[];
}

export const noEvents = (): SrsEvents => ({ started: [], developed: [], confirmed: [], lapsed: [], reviewedImplicitly: [], lapsedConfirmed: [] });

export function hardEvidence(p: NodeProgress, bank: Bank, id: string) {
  if (!needsHard(bank, id)) return true;
  const recent = (p.hardRecord ?? []).slice(-3);
  return new Set(recent.filter((r) => r.correct).map((r) => r.itemId)).size >= 2 && recent.some((r) => r.correct && r.spaced);
}

function confirm(p: NodeProgress, id: string, now: number, events: SrsEvents, bank: Bank) {
  if (p.status === 'reviewing' && p.passedGaps.some((g) => g >= 0.8) && p.passedGaps.some((g) => g >= 6) && hardEvidence(p, bank, id)) {
    p.status = 'confirmed';
    p.confirmedAt = now;
    events.confirmed.push(id);
  }
}

function passReview(p: NodeProgress, id: string, now: number, events: SrsEvents, bank: Bank, spaced = true) {
  const gap = (now - p.lastReviewAt) / DAY;
  const timing = clamp(gap / Math.max(1, p.intervalDays), 0.5, 1.5);
  if (spaced) p.passedGaps = [...p.passedGaps, +gap.toFixed(2)];
  p.intervalDays = Math.max(1, p.intervalDays * GROWTH * p.speed * timing);
  p.lastReviewAt = now;
  p.due = now + p.intervalDays * DAY;
  p.consecutiveMisses = 0;
  p.implicitCredit = 0;
  p.speed = Math.min(2, p.speed * 1.05);
  confirm(p, id, now, events, bank);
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
  /** Timed-module results review the target even before its due date, without acquisition credit. */
  moduleReview = false,
  /** Recently seen practice can review developed skills, but cannot supply acquisition or placement evidence. */
  practice = false,
): { progress: ProgressMap; events: SrsEvents } {
  const out = { ...progress };
  const events = noEvents();
  for (const t of item.skills) {
    const isTarget = t.role === 'target';
    const strong = isTarget || t.weight >= STRONG_WEIGHT;
    const prev = out[t.node];
    if (!prev && !strong) continue;
    if (practice && correct && (!prev || prev.status === 'seen' || prev.status === 'developing')) continue;
    const p: NodeProgress = prev ? { ...prev, passages: [...prev.passages], passedGaps: [...prev.passedGaps] } : fresh(now);
    if (isTarget && item.tier === 'hard') {
      const spaced = (p.status === 'reviewing' || p.status === 'confirmed') && (now - p.lastReviewAt) / DAY >= 0.5 && reviewDue(p, now);
      p.hardRecord = [...(p.hardRecord ?? []).filter((r) => r.itemId !== item.id), { itemId: item.id, correct, spaced: correct && spaced }].slice(-3);
    }
    if (moduleReview && isTarget && p.status !== 'reviewing' && p.status !== 'confirmed') {
      if (prev) out[t.node] = p;
      continue;
    }
    if (isTarget && probe && !practice) {
      p.probedAt = now;
      if (correct) p.probePassed = true;
    }
    if (isTarget) {
      p.seenTarget++;
      if (!practice || !correct) p.recentTarget = [...(p.recentTarget ?? []), correct].slice(-5);
      if (p.status === 'seen') {
        p.status = 'developing';
        events.started.push(t.node);
      }
    } else p.seenComponent++;
    p.lastPracticed = now;

    if (strong && !practice) p.record = [...(p.record ?? []), correct].slice(-FOUNDATION_RECORD);
    if (p.status === 'seen' || p.status === 'developing') {
      if (isTarget) p.attemptsTarget++;
      if (correct && strong) {
        p.correct++;
        if (!p.passages.includes(item.passageId)) p.passages.push(item.passageId);
      }
      if (!practice && enoughEvidence(p, bank, t.node)) {
        if (p.status === 'seen') events.started.push(t.node);
        p.status = 'reviewing';
        p.developedAt = now;
        // 1.5 when developed in the fewest tries the evidence rule allows, 1 at half again as many.
        p.speed = clamp((1.5 * EVIDENCE.correct) / Math.max(1, p.attemptsTarget), 0.5, 1.5);
        // A first interval of a day, or half the last one for a skill that lapsed.
        p.intervalDays = Math.max(1, p.intervalDays || 1);
        p.lastReviewAt = now;
        p.due = now + p.intervalDays * DAY;
        events.developed.push(t.node);
      }
    } else {
      // Reviewing or confirmed.
      const gapDays = (now - p.lastReviewAt) / DAY;
      const counts = strong && (isTarget || p.speed >= 1);
      // A miss counts against a review when this node is the target, or most likely the cause.
      if (!correct && strong && (isTarget || !blame || (blame[t.node] ?? 0) >= MISS_SHARE)) {
        const failedReview = (moduleReview && isTarget) || (gapDays >= 0.5 && reviewDue(p, now));
        p.consecutiveMisses++;
        p.speed = Math.max(0.5, p.speed * 0.85);
        p.intervalDays = Math.max(1, p.intervalDays * 0.5);
        // Retention is shown again from here: gaps passed before a miss don't count toward confirmed.
        p.passedGaps = [];
        p.due = now + p.intervalDays * DAY;
        if (failedReview) {
          // A failed review sends it back to developing: a couple more right answers bring
          // it back, with a first interval half the one it failed.
          p.status = 'developing';
          p.correct = Math.max(0, p.correct - 2);
          p.consecutiveMisses = 0;
          p.probePassed = false;
          // A foundational skill keeps its record, miss included: it is back once her recent
          // answers meet the bar again. (Wiping it made an 85-90% reader re-earn 20 answers
          // after every missed review, so she cycled on T0 for weeks.)
          events.lapsed.push(t.node);
          if (prev?.status === 'confirmed') events.lapsedConfirmed!.push(t.node);
        } else if (p.consecutiveMisses >= 2) {
          p.status = 'developing';
          p.correct = 0;
          p.passages = [];
          p.attemptsTarget = 0;
          p.consecutiveMisses = 0;
          p.probePassed = false;
          events.lapsed.push(t.node);
          if (prev?.status === 'confirmed') events.lapsedConfirmed!.push(t.node);
        }
      } else if (correct && ((moduleReview && isTarget) || (gapDays >= 0.5 && reviewDue(p, now)))) {
        if (counts) passReview(p, t.node, now, events, bank, gapDays >= 0.5 && reviewDue(p, now));
        else if (!strong && p.speed >= 1) {
          p.implicitCredit += t.weight;
          if (p.implicitCredit >= 1) {
            passReview(p, t.node, now, events, bank);
            events.reviewedImplicitly!.push(t.node);
          }
        }
      } else if (correct) p.consecutiveMisses = 0;
    }
    if (p.status === 'confirmed' && !hardEvidence(p, bank, t.node)) {
      p.status = 'reviewing';
      p.confirmedAt = undefined;
    }
    if (correct && isTarget && item.band === 'T7') confirm(p, t.node, now, events, bank);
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
  if (moduleReview) return { progress: out, events };
  // Placement (as Math Academy's encompassings): a right answer on a skill at a harder
  // band shows the same skill on easier texts is there. Below developed, those easier
  // nodes are marked developed (placed) with a first review in about a day; they are
  // confirmed only by spaced reviews, and lapse like any other. Same strand step only,
  // down through full-weight band links, at most PLACE_DEPTH bands, and only once the
  // harder skill itself has enough right answers to go on (EVIDENCE).
  const placer = out[item.target];
  if (!practice && correct && placer && (placer.status === 'reviewing' || placer.status === 'confirmed' || enoughAnswers(placer, bank, item.target))) {
    let at = item.target;
    for (let depth = 0; depth < PLACE_DEPTH; depth++) {
      const down = NODE[at]?.prereqs.find((q) => q.kind === 'band' && q.weight >= 1);
      if (!down) break;
      at = down.id;
      const lower = NODE[at];
      // A foundational skill is earned, never placed.
      if (!lower?.available || lower.foundational) continue;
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
  // Embedded skills (graph.ts embedded: everything the item's skills rest on, across
  // strands, with decaying weight). A right answer is their review when due: in full
  // where strongly embedded (EMBED_FULL), as partial credit otherwise. So exact matches
  // aren't re-tested while she does well on what builds on them. A miss counts only
  // weakly against them (partial credit lost), never a lapse; blame stays as it is.
  const own = new Set(item.skills.map((t) => t.node));
  const embeds = new Map<string, number>();
  for (const t of item.skills) {
    if (t.role !== 'target' && t.weight < STRONG_WEIGHT) continue;
    for (const [id, w] of embedded(t.node)) {
      const ww = w * (t.role === 'target' ? 1 : t.weight);
      if (!own.has(id) && ww > (embeds.get(id) ?? 0)) embeds.set(id, ww);
    }
  }
  for (const id of item.encompasses ?? []) if (!own.has(id)) embeds.set(id, 1);
  for (const [id, w] of embeds) {
    const prev = out[id];
    if (!prev || (prev.status !== 'reviewing' && prev.status !== 'confirmed')) continue;
    if ((now - prev.lastReviewAt) / DAY < 0.5 || !reviewDue(prev, now)) continue;
    const p = { ...prev, passages: [...prev.passages], passedGaps: [...prev.passedGaps] };
    if (correct) {
      p.implicitCredit += w >= EMBED_FULL ? 1 : w;
      if (p.implicitCredit >= 1) {
        passReview(p, id, now, events, bank);
        events.reviewedImplicitly!.push(id);
      }
    } else p.implicitCredit = Math.max(0, p.implicitCredit - 0.5 * w);
    out[id] = p;
  }
  // A foundation (the one-sentence ladder) that two misses on items strongly embedding
  // it, within a day, call into doubt has failed its review: back to practising it, and
  // what builds on it waits (gatesHeld).
  if (!correct)
    for (const [id, w] of embeds) {
      const prev = out[id];
      if (!foundational(id) || w < EMBED_FULL || !prev || (prev.status !== 'reviewing' && prev.status !== 'confirmed')) continue;
      const misses = [...(prev.embedMisses ?? []).filter((t) => now - t < EMBED_MISS_WINDOW), now];
      const p: NodeProgress = { ...prev, embedMisses: misses };
      if (misses.length >= 2) {
        if (prev.status === 'confirmed') events.lapsedConfirmed!.push(id);
        p.status = 'developing';
        p.correct = Math.max(0, p.correct - 2);
        p.intervalDays = Math.max(1, p.intervalDays * 0.5);
        p.passedGaps = [];
        p.embedMisses = [];
        // A fresh record: she shows it again before what builds on it goes on.
        p.record = [];
        events.lapsed.push(id);
      }
      out[id] = p;
    }
  return { progress: out, events };
}

/**
 * The version of the rules a skill's status was earned under. 1: anything before the
 * evidence rule (1 right to test out, then 3 right; placement on 1 right). 2: 5 right
 * on 2 passages (or what a thin skill has), placement only from a skill with that.
 * 3: the one-sentence ladder at T0; literal understanding at T0 is earned through it.
 * 4: T7 confirmation also needs hard target evidence where the bank has five hard items.
 */
export const RULES_VERSION = 4;

/**
 * Re-apply the current rules to statuses saved under older ones: a skill marked
 * developed (reviewing or confirmed) without the right answers the current rules ask
 * for goes back to developing, keeping its counts, so a few more right answers bring
 * it back; one placed by a harder skill stays only if that skill has its evidence now.
 * Estimates are left alone. Returns the nodes that went back.
 */
export function reapplyRules(progress: ProgressMap, bank: Bank, fromVersion = 1): { progress: ProgressMap; demoted: string[] } {
  const out: ProgressMap = {};
  const demoted: string[] = [];
  const holds = (id: string, p: NodeProgress | undefined) => !!p && enoughAnswers(p, bank, id);
  for (const [id, p] of Object.entries(progress)) {
    if (fromVersion >= 3) {
      if (p.status === 'confirmed' && !hardEvidence(p, bank, id)) {
        out[id] = { ...p, status: 'reviewing', confirmedAt: undefined };
        demoted.push(id);
      } else out[id] = p;
      continue;
    }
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
      if (p.status === 'confirmed' && !hardEvidence(p, bank, id)) {
        out[id] = { ...p, status: 'reviewing', confirmedAt: undefined };
        demoted.push(id);
      } else out[id] = p;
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
  if (p && !n.foundational && probeHolds(p, now) && enoughAnswers(p, bank, id)) return true;
  return !!p && enoughEvidence(p, bank, id);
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

/** Short-text practice before T3: two of the last five target answers right in each demand.
 * This is exposure with success, not mastery; ordinary development and review bars
 * still apply. Components and placement cannot supply the target answers.
 */
export const BRIDGE_RIGHT = 2;
export const bridgePracticeHeld = (id: string, progress: ProgressMap) => (progress[id]?.recentTarget ?? []).filter(Boolean).length >= BRIDGE_RIGHT;
export const bridgePractised = (progress: ProgressMap) => T2_BRIDGE.every((id) => bridgePracticeHeld(id, progress));

/**
 * Whether what a skill needs is there: its gates satisfied and, above T0, literal
 * understanding on the band below (some skills start at a higher band with no gate of
 * their own). A skill opens on this, and new work on a started skill waits on it too:
 * if a foundation slips (a failed review of exact matches), what builds on it pauses
 * until it is back (Mark: how can she do anything else if she can't do that?).
 */
export function gatesHeld(id: string, progress: ProgressMap, estimates: Estimates, bank: Bank, now: number) {
  const n = NODE[id];
  // The bridge introduces demands at a length she already understands. Its soft
  // links must not turn back into gates through the embedded-foundation check.
  if ((T2_BRIDGE as readonly string[]).includes(id)) return satisfied(levelNode('T2'), progress, estimates, bank, now);
  if (n.band === 'T3' && !bridgePractised(progress)) return false;
  const bi = bandIndex(n.band);
  const below = bi > 0 ? levelNode(BANDS[bi - 1]) : undefined;
  if (!gates(n).every((q) => satisfied(q.id, progress, estimates, bank, now)) || (below && !satisfied(below, progress, estimates, bank, now))) return false;
  // Hard gate: every foundational skill it embeds, at its band or below.
  for (const [f] of embedded(id)) {
    const fn = NODE[f];
    // (Not one that leans on this skill in turn: two that embed each other can't both wait.)
    if (fn?.foundational && fn.available && bandIndex(fn.band) <= bi && !embedded(f).has(id) && !satisfied(f, progress, estimates, bank, now)) return false;
  }
  return true;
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
    const open = n.available && gatesHeld(n.id, progress, estimates, bank, now);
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

