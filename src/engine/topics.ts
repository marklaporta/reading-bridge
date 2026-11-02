// Topics choose texts, never skills or mastery. Counts survive reloads and sessions.
import { TOPICS, type TopicId } from '../content/topics';
import { bandIndex } from '../graph/graph';
import type { Bank } from './items';
import type { LearnerState } from './learner';
import { reachedBand, statuses } from './srs';

export const TOPIC_SESSIONS = 3;
export const TOPIC_QUESTIONS = 40;
const RECENT_TOPICS = 3;

export interface TopicRun {
  topic: TopicId | null;
  sessions: number;
  questions: number;
  recent: TopicId[];
  sessionId?: string;
  /** A started but unanswered session doesn't use up a run. */
  sessionCounted?: boolean;
}

export const emptyTopicRun = (): TopicRun => ({ topic: null, sessions: 0, questions: 0, recent: [] });

/** Most unread real passages on open skills at her band (or the nearest with any). */
function nextTopic(state: LearnerState, bank: Bank, now: number, recent: TopicId[]) {
  const level = Math.max(0, reachedBand(state.progress, state.estimates, bank, now));
  const status = statuses(state.progress, state.estimates, bank, now);
  const seen = new Set(Object.keys(state.history).map(id => bank.passages.get(bank.byId.get(id)?.passageId ?? '')?.originalId));
  const fresh = [...bank.passages.values()].filter(p =>
    (p.origin === 'mined' || p.origin === 'data') && !seen.has(p.originalId) && p.topics.length &&
    (bank.byPassage.get(p.id) ?? []).some(i => status[i.target] === 'frontier' || status[i.target] === 'developing'),
  );
  const distance = Math.min(...fresh.map(p => Math.abs(bandIndex(p.band) - level)));
  const counts = new Map<TopicId, Set<string>>();
  for (const p of fresh.filter(p => Math.abs(bandIndex(p.band) - level) === distance)) {
    for (const topic of p.topics) {
      if (!counts.has(topic)) counts.set(topic, new Set());
      counts.get(topic)!.add(p.originalId);
    }
  }
  const ranked = Object.keys(TOPICS) as TopicId[];
  ranked.sort((a, b) => (counts.get(b)?.size ?? 0) - (counts.get(a)?.size ?? 0) || a.localeCompare(b));
  // If all topics have been visited, release the oldest first. Never force repeats
  // or AI texts to make a theme happen; a run can have no topic when real text is used up.
  for (let skip = 0; skip <= recent.length; skip++) {
    const topic = ranked.find(t => counts.get(t)?.size && !recent.slice(skip).includes(t));
    if (topic) return topic;
  }
  return null;
}

/** Called at a session start and before planning a new passage; resumes are idempotent. */
export function prepareTopicRun(state: LearnerState, bank: Bank, now: number, sessionId: string): LearnerState {
  const run = state.topicRun ?? emptyTopicRun();
  const newSession = run.sessionId !== sessionId;
  const expired = run.questions >= TOPIC_QUESTIONS || (newSession && run.sessions >= TOPIC_SESSIONS);
  if (!run.topic || expired) {
    const recent = run.topic ? [...run.recent.filter(t => t !== run.topic), run.topic].slice(-RECENT_TOPICS) : run.recent;
    return { ...state, topicRun: { ...emptyTopicRun(), topic: nextTopic(state, bank, now, recent), recent, sessionId } };
  }
  return newSession ? { ...state, topicRun: { ...run, sessionId, sessionCounted: false } } : state;
}

export function countTopicAnswer(run: TopicRun): TopicRun {
  return run.topic ? { ...run, questions: run.questions + 1, sessions: run.sessions + (run.sessionCounted ? 0 : 1), sessionCounted: true } : run;
}
