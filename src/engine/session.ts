// A timed reading session: she picks 5 to 25 minutes, then the scheduler hands her
// one passage at a time. Every answer is applied to the learner model at once and
// the whole app state is saved, so nothing is lost if she walks away or the tab
// closes. Pure functions over AppState; the UI saves after each one.
import { BAND_INFO, BANDS, bandIndex, friendlyName, NODE, type Band } from '../graph/graph';
import { PRACTICE_ACTIVITY_ID, type ActivityRef, type CompletionMetrics, type TimebackAdapter } from '../timeback/adapter';
import { expectedSeconds, isRapid, rapidFloorSeconds, shouldNudge } from './expected-time';
import { bank, type Bank, type Item } from './items';
import { itemTimeLimit } from './pacing';
import type { SatModule, SatResult } from './sat';
import { emptyLearner, recordAnswer, type LearnerState } from './learner';
import { eased, nextBlock, type Mode, type Planned, type SessionContext, type Source } from './scheduler';
import { DAY, dueBy, highestBandWorked, RULES_VERSION, statuses, type Status } from './srs';
import { sessionXp, type SessionXp } from './xp';
import { prepareTopicRun } from './topics';
import { answerIndices, isCorrect, validPick } from '../content/types';

export const MINUTE_CHOICES = [5, 10, 15, 20, 25] as const;
export const DEFAULT_MINUTES = 15;
/** Come back within this long (same tab) and the session carries on. */
export const RESUME_WINDOW_MS = 30 * 60_000;

export interface AnswerRecord {
  itemId: string;
  target: string;
  band: Band;
  mode: Mode;
  correct: boolean;
  rapid: boolean;
  ms: number;
  expectedSeconds: number;
  predicted: number;
  at: number;
  /** Which fallback served it: fresh real text, a forgotten repeat, AI-written, or recent practice. */
  source?: Source;
  /** Counted as reading: not a rapid guess and not under the reading floor (easing and mastery use only these). */
  valid?: boolean;
  timedOut?: boolean;
}

export interface BlockState {
  passageId: string;
  items: Planned[];
  index: number;
  /** Wrong picks on the current question (after the first one is recorded). */
  wrongPicks: number[];
  /** Last checked pair, for choose-two feedback (also survives a reload). */
  checkedPicks?: number[];
  solved: boolean;
  /** Wall-clock deadline, persisted across reloads; only on-the-clock items. */
  deadline?: number;
  timedOut?: boolean;
  /** Whether easing was on when the block was planned: crossing the line re-plans the rest. */
  eased?: boolean;
}

export interface SessionRecord {
  runId: string;
  minutes: number;
  startedAt: number;
  lastActiveAt: number;
  focusedSeconds: number;
  answers: AnswerRecord[];
  block?: BlockState;
  /** Skill statuses and level when the session started, for the summary. */
  before: { statuses: Record<string, Status>; band: Band };
  started: string[];
  developed: string[];
  confirmed: string[];
  strengthened: string[];
  strands: string[];
  lastNewBand?: number;
  /** Difficulty of the last new-work question (the scheduler's step rule). */
  lastNewB?: number;
  /** Node whose tip is showing before the current question, if any. */
  tip?: string;
}

export interface AppState {
  version: 3;
  satModule?: SatModule;
  satResult?: SatResult;
  satReadyAt?: number;
  learnerName: string;
  learner: LearnerState;
  totalXp: number;
  /** Last session length she chose. */
  minutes?: number;
  session?: SessionRecord;
  /** Run ids already reported to TimeBack (never report one twice). */
  reported: string[];
  /** Shown on the home screen after a session was finished for her. */
  lastAuto?: { minutes: number; xp: number; at: number };
  /** The most recent summary, for the map's "changed this session" highlight. */
  lastSummary?: Summary;
  /** The rules its skill statuses were earned under (srs.ts RULES_VERSION); older ones are re-checked on load. */
  rulesVersion?: number;
}

export const emptyApp = (learnerName = 'Reader'): AppState => ({ version: 3, learnerName, learner: emptyLearner(), totalXp: 0, reported: [], rulesVersion: RULES_VERSION });

export function contextOf(s: SessionRecord): SessionContext {
  return {
    answered: s.answers.length,
    correct: s.answers.filter((a) => a.correct).length,
    strands: s.strands,
    targets: s.answers.map((a) => a.target),
    lastNewBand: s.lastNewBand,
    lastNewB: s.lastNewB,
    served: new Set(s.answers.map((a) => a.itemId).concat(s.block ? s.block.items.map((p) => p.itemId) : [])),
    valid: s.answers.filter((a) => a.valid ?? !a.rapid).length,
    validCorrect: s.answers.filter((a) => (a.valid ?? !a.rapid) && a.correct).length,
  };
}

function newRunId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** Plan the next passage; shows the tip for a node met for the first time. */
function plan(app: AppState, s: SessionRecord, now: number, b: Bank): SessionRecord {
  const ctx = contextOf(s);
  const block = nextBlock(app.learner, b, ctx, now);
  if (!block) return { ...s, block: undefined };
  return withTip(app, { ...s, block: { passageId: block.passageId, items: block.items, index: 0, wrongPicks: [], solved: false, eased: eased(ctx) } }, b);
}

function withTip(app: AppState, s: SessionRecord, b: Bank): SessionRecord {
  const item = currentItem(s, b);
  const target = item?.target;
  const fresh = target && !app.learner.tipsShown.includes(target) && !s.started.includes(target) && !app.learner.progress[target];
  const remediationEasier = target && app.learner.remediation.episodes.some((e) => e.node === target && e.stage === 'easier' && e.streak === 0);
  return { ...s, tip: fresh || remediationEasier ? target : undefined };
}

export function startSession(app: AppState, minutes: number, now: number, b = bank()): AppState {
  if (app.satModule) return app;
  const s: SessionRecord = {
    runId: newRunId(),
    minutes,
    startedAt: now,
    lastActiveAt: now,
    focusedSeconds: 0,
    answers: [],
    before: { statuses: statuses(app.learner.progress, app.learner.estimates, b, now), band: highestBandWorked(app.learner.progress) },
    started: [],
    developed: [],
    confirmed: [],
    strengthened: [],
    strands: [],
  };
  app = { ...app, learner: prepareTopicRun(app.learner, b, now, s.runId) };
  return { ...app, minutes, lastAuto: undefined, session: plan(app, s, now, b) };
}

export function currentItem(s: SessionRecord | undefined, b = bank()): Item | undefined {
  const planned = s?.block?.items[s.block.index];
  return planned && b.byId.get(planned.itemId);
}

export function currentPlanned(s: SessionRecord | undefined): Planned | undefined {
  return s?.block?.items[s.block.index];
}

/** The fastest a real reading of the current question could be (rapid-guess floor). */
export function currentFloor(s: SessionRecord, b = bank()) {
  return rapidFloorSeconds(currentItem(s, b)!, (s.block?.index ?? 0) > 0);
}

/** Whether to show the gentle slow-down hint now (see expected-time.shouldNudge). */
export function nudgeNow(s: SessionRecord | undefined) {
  return !!s && shouldNudge(s.answers);
}

/** Expected seconds for the current question (passage reading time counted once per passage). */
export function currentExpected(s: SessionRecord, b = bank()) {
  const item = currentItem(s, b)!;
  return expectedSeconds(item, (s.block?.index ?? 0) > 0, b.passages.get(item.passageId));
}

export function dismissTip(app: AppState): AppState {
  const s = app.session;
  if (!s?.tip) return app;
  return { ...app, learner: { ...app.learner, tipsShown: [...new Set([...app.learner.tipsShown, s.tip])] }, session: { ...s, tip: undefined } };
}

export interface PickResult {
  app: AppState;
  right: boolean;
  /** XP this pick earned (first right answer only). */
  xp: number;
}

/**
 * She picked a choice or checked a pair. The first submission is her answer: it updates the
 * model and is saved straight away. Later picks only finish the question.
 * `msReading` is the time since the passage first appeared (defaults to `msSinceShown`):
 * it decides a rapid guess, so time spent on earlier questions counts as reading.
 */
export function pick(app: AppState, choice: number | readonly number[], msSinceShown: number, now: number, b = bank(), msReading = msSinceShown): PickResult {
  if (app.session?.block?.deadline !== undefined && now >= app.session.block.deadline) {
    const expired = expireItem(app, now, b);
    if (expired !== app) return { app: expired, right: false, xp: 0 };
  }
  return submit(app, choice, msSinceShown, now, b, msReading);
}

/** Starts only when the question is visible, after its tip. */
export function beginTimedItem(app: AppState, now: number, b = bank()): AppState {
  const s = app.session;
  const item = currentItem(s, b);
  if (!s?.block || s.tip || !item || s.block.deadline !== undefined || s.block.solved || s.answers.some((a) => a.itemId === item.id)) return app;
  const seconds = itemTimeLimit(item);
  return seconds === undefined ? app : { ...app, session: { ...s, block: { ...s.block, deadline: now + seconds * 1000 } } };
}

export function expireItem(app: AppState, now: number, b = bank()): AppState {
  const s = app.session;
  const block = s?.block;
  const item = currentItem(s, b);
  if (!s || !block || !item || itemTimeLimit(item) === undefined || block.deadline === undefined || now < block.deadline || block.solved || s.answers.some((a) => a.itemId === item.id)) return app;
  const ms = itemTimeLimit(item)! * 1000;
  return submit(app, [], ms, now, b, ms, true).app;
}

function submit(app: AppState, choice: number | readonly number[], msSinceShown: number, now: number, b: Bank, msReading: number, timedOut = false): PickResult {
  const s = app.session!;
  const block = s.block!;
  const item = currentItem(s, b)!;
  const planned = block.items[block.index];
  const picks = typeof choice === 'number' ? [choice] : [...choice];
  const right = !timedOut && isCorrect(item.question, choice);
  if (block.solved || (!timedOut && (!validPick(item.question, choice) || picks.some((i) => block.wrongPicks.includes(i))))) return { app, right: false, xp: 0 };
  const first = block.wrongPicks.length === 0 && !s.answers.some((a) => a.itemId === item.id);
  let next: AppState = app;
  let xp = 0;
  if (first) {
    const expected = currentExpected(s, b);
    const rapid = !timedOut && isRapid(Math.max(msReading, msSinceShown), currentFloor(s, b), right);
    // Mastery needs time to read: since the passage appeared (the floor for this
    // question), and on this question's own words. Faster than that, even a right
    // answer keeps its XP (above) but counts for nothing toward mastery.
    const underFloor = !timedOut && (Math.max(msReading, msSinceShown) < currentFloor(s, b) * 1000 || msSinceShown < rapidFloorSeconds(item, true) * 1000);
    const slow = msSinceShown > expected * 4000;
    const r = recordAnswer(app.learner, item, { correct: right, rapid: rapid || underFloor, slow, now, probe: planned.probe, source: planned.source }, b);
    const ev = r.effect.events;
    const remediated = r.state.remediation.episodes.flatMap((e) => e.weak.length ? e.weak : [e.node]);
    const record: AnswerRecord = { itemId: item.id, target: item.target, band: item.band, mode: planned.mode, correct: right, rapid, ms: msSinceShown, expectedSeconds: expected, predicted: r.effect.predicted, at: now, source: planned.source, valid: !(rapid || underFloor), ...(timedOut ? { timedOut: true } : {}) };
    xp = right && !rapid ? expected / 60 : 0;
    const ix = bandIndex(item.band);
    next = {
      ...app,
      learner: r.state,
      session: {
        ...s,
        lastActiveAt: now,
        answers: [...s.answers, record],
        strands: [...s.strands, item.strand],
        lastNewBand: planned.mode === 'new' ? ix : s.lastNewBand,
        lastNewB: planned.mode === 'new' && !planned.catchUp ? item.b : s.lastNewB,
        started: uniq([...s.started, ...ev.started]),
        developed: uniq([...s.developed, ...ev.developed]),
        confirmed: uniq([...s.confirmed, ...ev.confirmed]),
        strengthened: uniq([...s.strengthened, ...remediated]),
      },
    };
  }
  const ns = next.session!;
  return {
    app: { ...next, session: { ...ns, lastActiveAt: now, block: {
      ...ns.block!, solved: right || timedOut, ...(timedOut ? { timedOut: true } : {}),
      checkedPicks: Array.isArray(item.question.answer) ? picks : undefined,
      wrongPicks: [...ns.block!.wrongPicks, ...picks.filter((i) => !answerIndices(item.question).includes(i))],
    } } },
    right,
    xp,
  };
}

const uniq = (xs: string[]) => [...new Set(xs)];

export function timeUp(s: SessionRecord) {
  return s.focusedSeconds >= s.minutes * 60;
}

/**
 * Go on after a solved question: the next question on this passage, or a new
 * passage. Returns done when the time is up (she finishes the question she is on,
 * then no new passage starts) or nothing is left to ask.
 */
export function advance(app: AppState, now: number, b = bank()): { app: AppState; done: boolean } {
  const s = app.session!;
  if (timeUp(s)) return { app, done: true };
  const block = s.block;
  // The session crossed the easing line since this block was planned: the rest of the
  // block (not yet shown, so free to be chosen again) is planned afresh on the new side.
  const crossed = block && block.eased !== undefined && eased(contextOf({ ...s, block: undefined })) !== block.eased;
  if (block && block.index + 1 < block.items.length && !crossed) {
    const ns = withTip(app, { ...s, lastActiveAt: now, block: { ...block, index: block.index + 1, wrongPicks: [], checkedPicks: undefined, solved: false, deadline: undefined, timedOut: undefined } }, b);
    return { app: { ...app, session: ns }, done: false };
  }
  app = { ...app, learner: prepareTopicRun(app.learner, b, now, s.runId) };
  const ns = plan(app, { ...s, lastActiveAt: now, block: undefined }, now, b);
  return { app: { ...app, session: ns }, done: !ns.block };
}

/** Focused time from the timer, saved with every heartbeat. */
export function tick(app: AppState, focusedSeconds: number, now: number): AppState {
  if (!app.session) return app;
  return { ...app, session: { ...app.session, focusedSeconds, lastActiveAt: now } };
}

export interface Summary {
  runId: string;
  minutes: number;
  focusedMinutes: number;
  early: boolean;
  completedTime: boolean;
  xp: SessionXp;
  /** Grade of the average reader the speed is compared with. */
  speedGrade: string;
  started: string[];
  developed: string[];
  confirmed: string[];
  strengthened: string[];
  bandBefore: Band;
  bandAfter: Band;
  dueTomorrow: number;
  /** Every node whose state changed this session (pulses on the map). */
  changed: string[];
  activityName: string;
  at: number;
}

export function activityName(s: SessionRecord) {
  const counts = new Map<string, number>();
  for (const a of s.answers) counts.set(NODE[a.target]?.name ?? a.target, (counts.get(NODE[a.target]?.name ?? a.target) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([n]) => n.toLowerCase());
  return `Reading practice, ${s.minutes} min${top.length ? `: ${top.join(', ')}` : ''}`;
}

export function activityRef(s: SessionRecord): ActivityRef {
  return { id: PRACTICE_ACTIVITY_ID, name: activityName(s), runId: s.runId };
}

export function summarize(app: AppState, s: SessionRecord, now: number, reason: 'time' | 'early' | 'auto', b = bank()): Summary {
  const xp = sessionXp(s.answers, s.focusedSeconds);
  const after = statuses(app.learner.progress, app.learner.estimates, b, now);
  const changed = Object.keys(after).filter((id) => after[id] !== s.before.statuses[id]);
  const bandAfter = highestBandWorked(app.learner.progress);
  const worked = s.answers.map((a) => a.band);
  const speedBand = worked.length ? worked.sort((x, y) => bandIndex(y) - bandIndex(x))[Math.floor(worked.length / 2)] : bandAfter;
  return {
    runId: s.runId,
    minutes: s.minutes,
    focusedMinutes: Math.floor(s.focusedSeconds / 60),
    early: reason === 'early',
    completedTime: timeUp(s),
    xp,
    speedGrade: BAND_INFO[speedBand].gradeLabel,
    started: s.started,
    developed: s.developed,
    confirmed: s.confirmed,
    strengthened: s.strengthened,
    bandBefore: s.before.band,
    bandAfter,
    dueTomorrow: dueBy(app.learner.progress, now + DAY),
    changed: uniq([...changed, ...s.started, ...s.developed, ...s.confirmed]),
    activityName: activityName(s),
    at: now,
  };
}

/**
 * End the session: report it to TimeBack once (by runId, and never with no
 * answers), add its XP and clear it. Safe to call twice.
 */
export function finishSession(app: AppState, now: number, reason: 'time' | 'early' | 'auto', adapter: TimebackAdapter, b = bank()): { app: AppState; summary?: Summary } {
  app = expireItem(app, now, b);
  const s = app.session;
  if (!s) return { app };
  const summary = summarize(app, s, now, reason, b);
  const already = app.reported.includes(s.runId);
  if (s.answers.length === 0 || already) {
    return { app: { ...app, session: undefined }, summary: s.answers.length ? summary : undefined };
  }
  const metrics: CompletionMetrics = {
    xpEarned: summary.xp.xp,
    totalQuestions: summary.xp.answered,
    correctQuestions: summary.xp.right,
    masteredUnits: s.confirmed.length,
    expectedXp: +summary.xp.expectedXp.toFixed(2),
  };
  adapter.completed(activityRef(s), metrics);
  return {
    app: {
      ...app,
      session: undefined,
      totalXp: app.totalXp + summary.xp.xp,
      reported: [...app.reported, s.runId].slice(-200),
      lastSummary: summary,
      lastAuto: reason === 'auto' ? { minutes: summary.focusedMinutes, xp: summary.xp.xp, at: now } : app.lastAuto,
    },
    summary,
  };
}

/**
 * On opening the app: carry on a session left in this tab less than 30 minutes ago;
 * otherwise finish it for her (reporting what it had) and show a short card.
 */
export function onOpen(app: AppState, now: number, sameTab: boolean, adapter: TimebackAdapter, b = bank()): { app: AppState; resumed: boolean } {
  const lastActiveAt = app.session?.lastActiveAt ?? now;
  app = expireItem(app, now, b);
  const s = app.session;
  if (!s) return { app, resumed: false };
  if (sameTab && now - lastActiveAt <= RESUME_WINDOW_MS && !timeUp(s)) {
    app = { ...app, learner: prepareTopicRun(app.learner, b, now, s.runId) };
    // Items can disappear between versions; re-plan if the saved one is gone.
    if (s.block && !currentItem(s, b)) return { app: { ...app, session: plan(app, s, now, b) }, resumed: true };
    return { app, resumed: true };
  }
  return { app: finishSession(app, now, 'auto', adapter, b).app, resumed: false };
}

export const gradeLabel = (band: Band) => BAND_INFO[band].gradeLabel;
export const bandGrade = (band: Band) => BAND_INFO[band].grade;
export { BANDS, friendlyName };
