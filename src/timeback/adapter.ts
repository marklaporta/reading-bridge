// TimeBack reporting. The lesson engine only talks to this interface, so the app
// works the same with the mock (this example) or a real SDK client later.
//
// Shapes follow TimeBack's public docs (docs.timeback.com, beta) and Mark's notes
// from a parent's view of the TimeBack pages. Field names should be checked against the SDK before
// any real use.

export const APP_NAME = 'Reading Bridge';
export const COURSE = { id: 'reading-bridge-g2-g3', name: 'Reading Bridge: Grade 2 to 3', subject: 'Reading', grade: 3 } as const;

export interface Learner {
  id: string;
  email: string;
  /** Display name of the local reader profile (home use; SSO would supply this). */
  name?: string;
}

export interface TimeWindow {
  startTime: string;
  endTime: string;
  activeSeconds: number;
  inactiveSeconds: number;
  wasteSeconds: number;
  unknownSeconds: number;
  antiPatternSeconds: number;
}

export interface CompletionMetrics {
  xpEarned: number;
  totalQuestions: number;
  correctQuestions: number;
  /** Newly mastered in this run, never a running total (sessions: skills newly confirmed). */
  masteredUnits: number;
  /** Expected XP of the work served (sum of expected minutes), for comparison with xpEarned. */
  expectedXp?: number;
}

export interface ActivityRef {
  id: string;
  name: string;
  runId: string;
}

export type TimebackEvent =
  | {
      type: 'TimeSpentEvent';
      eventTime: string;
      actor: Learner;
      app: string;
      course: typeof COURSE;
      activity: ActivityRef;
      runId: string;
      window: TimeWindow;
    }
  | {
      type: 'ActivityEvent';
      action: 'Completed';
      eventTime: string;
      actor: Learner;
      subject: string;
      app: string;
      course: typeof COURSE;
      activity: ActivityRef;
      runId: string;
      metrics: CompletionMetrics;
    };

export interface TimebackAdapter {
  timeSpent(activity: ActivityRef, window: TimeWindow): void;
  completed(activity: ActivityRef, metrics: CompletionMetrics): void;
  /**
   * The page is going away (pagehide). A real adapter sends whatever is queued with
   * navigator.sendBeacon, which survives the page closing; the completion itself is
   * sent when the app next opens (or by the server once the session times out),
   * deduplicated by runId.
   */
  flushOnExit?(activity: ActivityRef): void;
}

/** Stable activity id for every adaptive session. */
export const PRACTICE_ACTIVITY_ID = 'reading-practice';
