// Saving the whole app state: one versioned key, written atomically (write a temp
// copy, then the real key, then drop the temp), so a crash mid-write leaves either
// the old state or the new one, never half of each. Loading falls back to the temp
// copy, then to migrating the old lesson progress, then to a fresh start.
import { emptyProgress, type Progress } from './progress';
import { bank, type Bank } from './items';
import { emptyApp, type AppState } from './session';
import type { NodeProgress } from './srs';
import { emptyTopicRun } from './topics';
import { DAY, reapplyRules, RULES_VERSION } from './srs';

export const STATE_KEY = 'reading-bridge:state:v3';
export const OLD_KEY = 'reading-bridge:progress:v2';

export type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const defaultStorage = (): KV | undefined => {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
};

export function saveState(app: AppState, storage = defaultStorage(), key = STATE_KEY) {
  if (!storage) return;
  try {
    const json = JSON.stringify(app);
    storage.setItem(`${key}:tmp`, json);
    storage.setItem(key, json);
    storage.removeItem(`${key}:tmp`);
  } catch {
    // Storage full or blocked: the state lasts for this tab only.
  }
}

function valid(x: unknown): x is AppState {
  const a = x as AppState;
  return (
    !!a &&
    a.version === 3 &&
    typeof a.totalXp === 'number' &&
    !!a.learner &&
    typeof a.learner.estimates === 'object' &&
    typeof a.learner.progress === 'object' &&
    typeof a.learner.history === 'object' &&
    !!a.learner.remediation &&
    Array.isArray(a.learner.remediation.episodes) &&
    Array.isArray(a.reported) &&
    (a.session === undefined || (typeof a.session.runId === 'string' && Array.isArray(a.session.answers)))
  );
}

/** Statuses saved under older rules are re-checked against the current ones (srs.ts reapplyRules). */
export function currentRules(app: AppState, b: Bank): AppState {
  if ((app.rulesVersion ?? 1) >= RULES_VERSION) return app;
  const { progress } = reapplyRules(app.learner.progress, b, app.rulesVersion ?? 1);
  return { ...app, rulesVersion: RULES_VERSION, learner: { ...app.learner, progress } };
}

function parse(raw: string | null): AppState | undefined {
  if (!raw) return undefined;
  try {
    const x = JSON.parse(raw);
    if (!valid(x)) return undefined;
    return { ...x, learner: { ...x.learner, topicRun: x.learner.topicRun ?? emptyTopicRun() } };
  } catch {
    return undefined;
  }
}

/**
 * Load the state saved under `key`. With `migrateOld`, fall back to the old
 * single-user lesson progress when there is no saved state.
 */
export function loadState(storage = defaultStorage(), now = Date.now(), b?: Bank, key = STATE_KEY, migrateOld = true): AppState {
  if (!storage) return emptyApp();
  let saved: AppState | undefined;
  try {
    saved = parse(storage.getItem(key)) ?? parse(storage.getItem(`${key}:tmp`));
  } catch {
    saved = undefined;
  }
  if (saved) return currentRules(saved, b ?? bank());
  if (!migrateOld) return emptyApp();
  let old: Progress | undefined;
  try {
    const raw = storage.getItem(OLD_KEY);
    old = raw ? { ...emptyProgress(), ...JSON.parse(raw) } : undefined;
  } catch {
    old = undefined;
  }
  return old ? migrate(old, now, b ?? bank()) : emptyApp();
}

/** Which nodes each old lesson worked on. */
export const LESSON_NODES: Record<string, string[]> = {
  L01a: ['details.exact-match@T0'],
  L02a: ['words.same-meaning@T0'],
  L03a: ['characters.who-feels@T0', 'characters.who-feels@T1'],
  L04b: ['pov.said-vs-true@T0'],
  L04c: ['pov.said-vs-true@T1'],
  L05a: ['infer.feelings-from-actions@T1'],
  L05b: ['infer.feelings-from-actions@T1'],
  L05c: ['infer.feelings-from-actions@T1'],
  N01a: ['details.key-details@T2'],
  N01b: ['central.main-idea@T2'],
  L06a: ['details.key-details@T2'],
  L06c: ['characters.sequence-cause@T2'],
  L07a: ['infer.said-or-figured@T2'],
  L07b: ['infer.said-or-figured@T2'],
  L07c: ['infer.figure-out@T2'],
  N02a: ['characters.sequence-cause@T2'],
  N02b: ['characters.sequence-cause@T2'],
  L08a: ['central.main-idea@T2'],
  L08b: ['central.central-message@T2'],
  L09a: ['structure.story-parts@T2'],
  L10a: ['characters.traits-motives@T2'],
  L11a: ['words.non-literal@T1'],
  L11b: ['structure.text-features@T2', 'words.context-clues@T2'],
  L12a: ['infer.predict@T2'],
  L12b: ['pov.who-is-telling@T1'],
  N03a: ['pov.fact-opinion@T2'],
  L13a: ['compare.two-texts@T2'],
  L14a: ['details.key-details@T3', 'central.main-idea@T3'],
  L14b: ['structure.paragraph-roles@T3', 'details.across-paragraphs@T3'],
  L14c: ['characters.sequence-cause@T3'],
};

/** Moderate confidence for a migrated node: predicted about 0.9 on its standard item. */
const MIGRATED_MARGIN = 2;

/** Old lesson progress -> a learner model where passed lessons' nodes have a start on the evidence (3 right on 2 passages). */
export function migrate(old: Progress, now: number, b: Bank): AppState {
  const app = emptyApp(old.learnerName);
  const estimates = { ...app.learner.estimates };
  const progress: Record<string, NodeProgress> = {};
  for (const [lesson, lp] of Object.entries(old.lessons)) {
    if (!lp.passed) continue;
    for (const id of LESSON_NODES[lesson] ?? []) {
      estimates[id] = { theta: (b.standardB.get(id) ?? 0) + MIGRATED_MARGIN, variance: 0.8, updatedAt: now };
      progress[id] = {
        status: 'reviewing',
        firstSeenAt: now,
        lastPracticed: now,
        correct: 3,
        passages: ['migrated-1', 'migrated-2'],
        attemptsTarget: 4,
        seenTarget: 4,
        seenComponent: 0,
        intervalDays: 1,
        due: now + DAY,
        lastReviewAt: now,
        passedGaps: [],
        consecutiveMisses: 0,
        implicitCredit: 0,
        speed: 1,
        developedAt: now,
      };
    }
  }
  // Earned under the old lesson rules: re-checked like any other saved state, so these
  // skills start as developing (3 right) and need the current evidence to count.
  return currentRules({ ...app, totalXp: old.totalXp, learner: { ...app.learner, estimates, progress }, rulesVersion: 1 }, b);
}
