// Synthetic learners for the simulation tests: true per-skill abilities and the
// same conjunctive response model the engine assumes.
import { NODES } from '../../src/graph/graph';
import { bank, BAND_B, guessRate, type Item } from '../../src/engine/items';
import { emptyLearner, recordAnswer, type LearnerState } from '../../src/engine/learner';
import { eased, nextBlock, type SessionContext } from '../../src/engine/scheduler';
import { makeRng, type Rng } from '../../src/engine/rng';
import { sigma } from '../../src/engine/model';
import { DAY, type SrsEvents } from '../../src/engine/srs';
import { prepareTopicRun } from '../../src/engine/topics';
import type { TopicId } from '../../src/content/topics';

export interface Learner {
  /** True ability per node. */
  truth: Record<string, number>;
  /** Ability gain per exposure as target. */
  learnRate: number;
  rng: Rng;
}

/** A learner whose true ability sits `level` logits above a band-T0 item, everywhere, with noise. */
export function makeLearner(level: number, seed: number, overrides: Record<string, number> = {}, learnRate = 0.005): Learner {
  const rng = makeRng(seed);
  const truth: Record<string, number> = {};
  // Noise per node from the seed and the node's id, so adding nodes to the graph doesn't reshuffle every learner.
  for (const n of NODES) truth[n.id] = BAND_B.T0 + level + (makeRng(seed ^ idHash(n.id))() - 0.5) * 0.6;
  return { truth: { ...truth, ...overrides }, learnRate, rng };
}

function idHash(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function trueP(l: Learner, item: Item) {
  const g = guessRate(item);
  let q = 1;
  for (const t of item.skills) q *= Math.pow(sigma(l.truth[t.node] - t.b), t.weight);
  return g + (1 - g) * q;
}

export interface Served {
  item: Item;
  topic?: TopicId;
  passageStart?: boolean;
  mode: string;
  /** A placement probe (scheduler.ts). */
  probe?: boolean;
  /** Which fallback served it (scheduler.ts). */
  source?: string;
  /** Catch-up work on a lagging strand (scheduler.ts balanceStrands). */
  catchUp?: boolean;
  /** What the answer did to skill statuses (srs.ts). */
  events?: SrsEvents;
  predicted: number;
  correct: boolean;
  blame: Record<string, number>;
  at: number;
}

/** Run `n` questions in one session starting at `now`, one question a minute. */
export function runSession(l: Learner, state: LearnerState, n: number, now: number, useTopics = true) {
  const b = bank();
  const ctx: SessionContext = { answered: 0, correct: 0, strands: [], served: new Set(), targets: [], valid: 0, validCorrect: 0 };
  const served: Served[] = [];
  let t = now;
  while (served.length < n) {
    state = prepareTopicRun(state, b, t, `sim-${now}`);
    const planning = useTopics ? state : { ...state, topicRun: { ...state.topicRun, topic: null } };
    const block = nextBlock(planning, b, ctx, t);
    if (!block) break;
    const blockEased = eased(ctx);
    for (const planned of block.items) {
      if (served.length >= n) break;
      // Crossing the easing line re-plans the rest of the block (session.ts advance).
      if (planned !== block.items[0] && eased(ctx) !== blockEased) break;
      const item = b.byId.get(planned.itemId)!;
      const correct = l.rng() < trueP(l, item);
      const r = recordAnswer(state, item, { correct, rapid: false, slow: false, now: t, probe: planned.probe, source: planned.source }, b);
      state = r.state;
      served.push({ item, topic: state.topicRun.topic ?? undefined, passageStart: planned === block.items[0], mode: planned.mode, probe: planned.probe, source: planned.source, catchUp: planned.catchUp, events: r.effect.events, predicted: r.effect.predicted, correct, blame: r.effect.blame, at: t });
      ctx.answered++;
      if (correct) ctx.correct++;
      ctx.valid!++;
      if (correct) ctx.validCorrect!++;
      ctx.strands.push(item.strand);
      ctx.targets!.push(item.target);
      ctx.served.add(item.id);
      if (planned.mode === 'new') {
        ctx.lastNewBand = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].indexOf(item.band);
        if (!planned.catchUp) ctx.lastNewB = item.b;
      }
      l.truth[item.target] += l.learnRate;
      t += 60_000;
    }
  }
  return { state, served, end: t };
}

export function runDays(l: Learner, days: number, perDay: number, start = Date.UTC(2026, 0, 5), useTopics = true) {
  let state = emptyLearner();
  const all: Served[] = [];
  for (let d = 0; d < days; d++) {
    const r = runSession(l, state, perDay, start + d * DAY, useTopics);
    state = r.state;
    all.push(...r.served);
  }
  return { state, served: all };
}

/**
 * A focused loop for remediation: keep asking items on `target` that also tag
 * `weak`, but follow remediation whenever it asks for something else (a filler
 * question on an easy node counts as the gap before returning).
 */
export function remediationLoop(l: Learner, target: string, weak: string, seedEstimates: LearnerState['estimates'], steps: number, now = Date.UTC(2026, 0, 5)) {
  const b = bank();
  let state: LearnerState = { ...emptyLearner(), estimates: seedEstimates };
  const log: { node: string; correct: boolean; blame: Record<string, number>; reason: string; item: Item }[] = [];
  const used = new Set<string>();
  const episodes = new Map<string, { node: string; weak: string[] }>();
  const filler = 'words.same-meaning@T0';
  let t = now;
  for (let i = 0; i < steps; i++) {
    const rt = remediationTargetsOf(state);
    const paused = state.remediation.episodes.some((e) => e.node === target && (e.stage === 'shoring' || (e.stage === 'returning' && e.returnAfter > 0)));
    // Normal practice also brings the weak skill back now and then (a review), which
    // is what lets the model tell a weak component from a weak target.
    const node = rt ?? (paused ? filler : i % 5 === 4 ? weak : target);
    const all = (b.byTarget.get(node) ?? []).filter((it) => node !== target || it.skills.some((s) => s.node === weak));
    // Real-text pools are finite: once a skill's items are used up, the loop reuses them
    // (the simulated reader has no memory of particular questions).
    const unused = all.filter((it) => !used.has(it.id));
    const pool = unused.length ? unused : all;
    const item = pool[Math.floor(l.rng() * pool.length)];
    if (!item) break;
    used.add(item.id);
    const correct = l.rng() < trueP(l, item);
    const r = recordAnswer(state, item, { correct, rapid: false, slow: false, now: t }, b);
    state = r.state;
    for (const e of state.remediation.episodes) episodes.set(e.id, { node: e.node, weak: e.weak });
    log.push({ node, correct, blame: r.effect.blame, reason: rt ? 'remediation' : 'normal', item });
    l.truth[item.target] += l.learnRate;
    t += 60_000;
  }
  return { state, log, episodes: [...episodes.values()] };
}

function remediationTargetsOf(state: LearnerState) {
  for (const e of [...state.remediation.episodes].reverse()) {
    if (e.stage === 'shoring') {
      const w = e.weak.find((x) => !e.done.includes(x));
      if (w) return w;
    }
    if (e.stage === 'easier' || (e.stage === 'returning' && e.returnAfter === 0)) return e.node;
  }
  return undefined;
}
