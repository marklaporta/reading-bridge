// Everything the engine knows about the learner, and the one function that applies
// an answer to it: model update, review schedule, miss log and remediation.
import type { Bank, Item } from './items';
import { countTopicAnswer, emptyTopicRun, type TopicRun } from './topics';
import { adoptPrior, update, type Estimates } from './model';
import { afterAnswer, emptyRemediation, logAnswer, type RemediationState } from './remediation';
import { applyAnswer, noEvents, type ProgressMap, type SrsEvents } from './srs';

export interface LearnerState {
  topicRun: TopicRun;
  estimates: Estimates;
  progress: ProgressMap;
  /** When each item was last served (ms): never repeat one within 30 days. */
  history: Record<string, number>;
  remediation: RemediationState;
  /** Nodes whose tip she has seen. */
  tipsShown: string[];
  /** Her last answers across sessions (right or not, rapid guesses left out), newest last. */
  recent?: boolean[];
}

/** How many recent answers the rolling accuracy looks at. */
export const RECENT = 40;

export const emptyLearner = (): LearnerState => ({ topicRun: emptyTopicRun(), estimates: {}, progress: {}, history: {}, remediation: emptyRemediation(), tipsShown: [], recent: [] });

export interface AnswerInput {
  correct: boolean;
  /** Answered faster than a quarter of the expected time: counts for nothing. */
  rapid: boolean;
  /** Took far longer than expected (more than 4x): counts a bit less. */
  slow: boolean;
  now: number;
  /** A placement probe (scheduler.ts): a pass opens the next band. */
  probe?: boolean;
}

export interface AnswerEffect {
  predicted: number;
  blame: Record<string, number>;
  events: SrsEvents;
}

let counter = 0;
const newId = () => `ep-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function recordAnswer(state: LearnerState, item: Item, input: AnswerInput, bank: Bank): { state: LearnerState; effect: AnswerEffect } {
  const history = { ...state.history, [item.id]: input.now };
  const topicRun = countTopicAnswer(state.topicRun ?? emptyTopicRun());
  if (input.rapid) {
    // A rapid guess tells us nothing about her reading.
    const { predicted, blame } = update(state.estimates, item, input.correct, input.now, 0);
    return { state: { ...state, history, topicRun }, effect: { predicted, blame, events: noEvents() } };
  }
  const evidence = input.slow && input.correct ? 0.7 : 1;
  // A passed probe counts on its prerequisites' word as well as its own (model.adoptPrior).
  const before = input.probe && input.correct ? adoptPrior(state.estimates, item.target, input.now) : state.estimates;
  const { estimates, predicted, blame } = update(before, item, input.correct, input.now, evidence);
  const { progress, events } = applyAnswer(state.progress, item, input.correct, input.now, estimates, bank, input.probe, blame);
  const log = logAnswer(state.remediation.log, { itemId: item.id, correct: input.correct, predicted, blame, at: input.now }, item.skills);
  const remediation = afterAnswer({ ...state.remediation, log }, { target: item.target, correct: input.correct }, estimates, progress, bank, input.now, newId);
  const recent = [...(state.recent ?? []), input.correct].slice(-RECENT);
  return { state: { ...state, estimates, progress, history, remediation, recent, topicRun }, effect: { predicted, blame, events } };
}
