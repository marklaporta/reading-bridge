// Mock TimeBack: builds the events a real integration would send, keeps them for
// the developer panel, and posts them to the dev server, which appends them to
// logs/timeback-events.jsonl.
import {
  APP_NAME,
  COURSE,
  type ActivityRef,
  type CompletionMetrics,
  type Learner,
  type TimebackAdapter,
  type TimebackEvent,
  type TimeWindow,
} from './adapter';

type Listener = (events: TimebackEvent[]) => void;

export class MockTimeback implements TimebackAdapter {
  private events: TimebackEvent[] = [];
  private listeners = new Set<Listener>();

  constructor(private learner: Learner) {}

  /** Events from now on carry this reader as the actor. */
  setLearner(learner: Learner) {
    this.learner = learner;
  }

  timeSpent(activity: ActivityRef, window: TimeWindow) {
    this.emit({
      type: 'TimeSpentEvent',
      eventTime: new Date().toISOString(),
      actor: this.learner,
      app: APP_NAME,
      course: COURSE,
      activity,
      runId: activity.runId,
      window,
    });
  }

  completed(activity: ActivityRef, metrics: CompletionMetrics) {
    this.emit({
      type: 'ActivityEvent',
      action: 'Completed',
      eventTime: new Date().toISOString(),
      actor: this.learner,
      subject: COURSE.subject,
      app: APP_NAME,
      course: COURSE,
      activity,
      runId: activity.runId,
      metrics,
    });
  }

  flushOnExit(activity: ActivityRef) {
    // Mock: nothing is queued; a real adapter would sendBeacon here.
    console.info(`[TimeBack mock] page hidden: would beacon queued events for run ${activity.runId}`);
  }

  all() {
    return this.events;
  }

  clear() {
    this.events = [];
    this.notify();
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.events);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(e: TimebackEvent) {
    this.events = [...this.events, e];
    this.notify();
    // Best effort: the log file only exists when running under `npm run dev`.
    fetch('/__timeback-mock', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(e),
    }).catch(() => {});
  }

  private notify() {
    for (const fn of this.listeners) fn(this.events);
  }
}

export const timeback = new MockTimeback({ id: 'local-learner-1', email: 'reader@example.local' });
