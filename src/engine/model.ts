// Learner model: per node, an ability estimate theta and its uncertainty (a
// variance), on the same logit scale as item difficulty. A question exercises
// several skills, and all of them have to work for the answer to come out right,
// so prediction is conjunctive:
//
//   P(correct) = g + (1 - g) * prod_k sigma(theta_k - b_k) ^ w_k
//
// with g the guessing rate (1/4, or 1/2 for two-choice items). Updates are a
// Laplace (Kalman-style) step on each tagged skill: the step is the variance times
// the gradient of the log-likelihood, so a skill we know little about moves a lot
// (a strong reader climbs fast) and a well-known one barely moves. On a miss the
// gradient for skill k is proportional to w_k * (1 - sigma_k): blame lands mostly on
// the weakest tagged skill.
import { levelNode, NODE } from '../graph/graph';
import type { Item, SkillTag } from './items';
import { guessRate } from './items';

export interface NodeEstimate {
  theta: number;
  variance: number;
  /** When the estimate was last updated (ms), for uncertainty drift. */
  updatedAt: number;
  /** Running surprise: a moving average of (result - prediction) on items tagging this skill. */
  surprise?: number;
}

export const PRIOR_THETA = -1.5;
export const PRIOR_VARIANCE = 4;
const MIN_VARIANCE = 0.05;
const MAX_STEP = 2;
/** Uncertainty grows a little while a skill goes unpractised (per day). */
const DRIFT_PER_DAY = 0.01;
/** How fast the running surprise follows new results (scaled by the tag's weight). */
const SURPRISE_DECAY = 0.3;
/** Running surprise beyond this re-opens a skill's uncertainty... */
const SURPRISE_AT = 0.12;
/** ...to at least this variance (more for bigger surprises). */
const SURPRISE_VARIANCE = 0.8;
const DAY = 86_400_000;

export const sigma = (x: number) => 1 / (1 + Math.exp(-x));

export type Estimates = Record<string, NodeEstimate>;

/**
 * The estimate for a node, or a prior for one never seen: the weighted mean of its
 * prerequisites' estimates (same scale, so a harder band's items come out harder),
 * with extra uncertainty.
 */
export function estimate(est: Estimates, id: string, now = 0, depth = 0): NodeEstimate {
  const e = est[id];
  if (e) {
    const days = Math.max(0, (now - e.updatedAt) / DAY);
    return { ...e, variance: Math.min(PRIOR_VARIANCE, e.variance + DRIFT_PER_DAY * days) };
  }
  const node = NODE[id];
  if (!node || depth > 6) return { theta: PRIOR_THETA, variance: PRIOR_VARIANCE, updatedAt: now };
  let wsum = 0;
  let tsum = 0;
  let vsum = 0;
  for (const p of node.prereqs.filter((q) => q.gate || q.kind === 'level')) {
    const pe = estimate(est, p.id, now, depth + 1);
    if (pe.variance >= PRIOR_VARIANCE) continue;
    const w = Math.max(p.weight, 0.3);
    wsum += w;
    tsum += w * pe.theta;
    vsum += w * pe.variance;
  }
  if (wsum === 0) {
    // Nothing it rests on has been measured (a strand like grammar, with no reading
    // prerequisites): her literal understanding at the same band is the best guess, with
    // more doubt.
    const level = levelNode(node.band);
    if (level !== id) {
      const le = estimate(est, level, now, depth + 1);
      if (le.variance < PRIOR_VARIANCE) return { theta: le.theta, variance: Math.min(PRIOR_VARIANCE, le.variance + 1), updatedAt: now };
    }
    return { theta: PRIOR_THETA, variance: PRIOR_VARIANCE, updatedAt: now };
  }
  return { theta: tsum / wsum, variance: Math.min(PRIOR_VARIANCE, vsum / wsum + 0.6), updatedAt: now };
}

/**
 * After a passed placement probe: when what a node's prerequisites predict for it is
 * higher than its own estimate (one early miss can sink it), pull its estimate toward
 * the prerequisites' word, weighted by how sure each is. The probe was offered on that
 * word and the pass bears it out.
 */
export function adoptPrior(est: Estimates, id: string, now: number): Estimates {
  const { [id]: own, ...rest } = est;
  if (!own) return est;
  const prior = estimate(rest, id, now);
  if (prior.theta <= own.theta) return est;
  // Precision-weighted, so a well-measured node barely moves and a thinly measured one moves most.
  const w = 1 / own.variance + 1 / prior.variance;
  return { ...est, [id]: { theta: (own.theta / own.variance + prior.theta / prior.variance) / w, variance: own.variance, updatedAt: now } };
}

/** Chance the learner gets the item right (first try). */
/**
 * Chance of a right answer on one skill, averaged over how unsure we are of her
 * ability (the probit approximation): a skill she has barely shown, or a harder text
 * she hasn't read yet, predicts nearer 50/50 instead of trusting a borrowed estimate.
 */
export const PREDICT = { uncertainty: 0 };

export function skillP(e: NodeEstimate, b: number) {
  return sigma((e.theta - b) / Math.sqrt(1 + (PREDICT.uncertainty * Math.PI * e.variance) / 8));
}

/** Chance she gets the item right (first try), from every skill it demands. */
export function predict(est: Estimates, item: Pick<Item, 'skills' | 'question'>, now = 0): number {
  const g = guessRate(item as Item);
  let q = 1;
  for (const t of item.skills) q *= Math.pow(skillP(estimate(est, t.node, now), t.b), t.weight);
  return g + (1 - g) * q;
}

/** Each tagged skill's share of the blame for a miss: w_k (1 - sigma_k), normalised. */
export function blameShares(est: Estimates, skills: SkillTag[], now = 0): Record<string, number> {
  const raw = skills.map((t) => t.weight * (1 - sigma(estimate(est, t.node, now).theta - t.b)));
  const total = raw.reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(skills.map((t, i) => [t.node, raw[i] / total]));
}

export interface UpdateResult {
  estimates: Estimates;
  predicted: number;
  blame: Record<string, number>;
}

/**
 * Update every tagged skill after an answer. `evidence` scales the update: 1 for a
 * normal answer, less for a very slow one, 0 for a rapid guess (no update at all).
 */
export function update(est: Estimates, item: Pick<Item, 'skills' | 'question'>, correct: boolean, now: number, evidence = 1): UpdateResult {
  const predicted = predict(est, item, now);
  const blame = blameShares(est, item.skills, now);
  if (evidence <= 0) return { estimates: est, predicted, blame };
  const g = guessRate(item as Item);
  const sig = item.skills.map((t) => sigma(estimate(est, t.node, now).theta - t.b));
  const q = item.skills.reduce((acc, t, i) => acc * Math.pow(sig[i], t.weight), 1);
  const p = g + (1 - g) * q;
  const x = correct ? 1 : 0;
  const next = { ...est };
  item.skills.forEach((t, i) => {
    const e = estimate(est, t.node, now);
    const dP = (1 - g) * q * t.weight * (1 - sig[i]);
    const info = (dP * dP) / (p * (1 - p));
    // Volatility (as in Glicko-2): when results keep beating (or missing) the prediction
    // on this skill, the estimate is off, so its uncertainty opens back up and it moves
    // faster. A strong reader who keeps getting it right gets credit in a few answers
    // instead of creeping up for a dozen.
    const surprise = (1 - SURPRISE_DECAY * t.weight) * (e.surprise ?? 0) + SURPRISE_DECAY * t.weight * (x - p);
    const floor = Math.abs(surprise) > SURPRISE_AT ? Math.min(PRIOR_VARIANCE, SURPRISE_VARIANCE * (Math.abs(surprise) / SURPRISE_AT)) : 0;
    const prior = Math.max(e.variance, floor);
    const variance = Math.max(MIN_VARIANCE, 1 / (1 / prior + evidence * info));
    const score = ((x - p) / (p * (1 - p))) * dP;
    const step = Math.max(-MAX_STEP, Math.min(MAX_STEP, evidence * variance * score));
    next[t.node] = { theta: e.theta + step, variance, updatedAt: now, surprise };
  });
  return { estimates: next, predicted, blame };
}

/** Predicted success on a node's standard (median) item, with only that skill tagged. */
export function standardP(est: Estimates, id: string, standardB: number, now = 0) {
  return 0.25 + 0.75 * sigma(estimate(est, id, now).theta - standardB);
}

/** The cautious side of standardP: ability taken `z` standard deviations below the estimate. */
export function standardPLow(est: Estimates, id: string, standardB: number, now = 0, z = 1) {
  const e = estimate(est, id, now);
  return 0.25 + 0.75 * sigma(e.theta - z * Math.sqrt(e.variance) - standardB);
}
