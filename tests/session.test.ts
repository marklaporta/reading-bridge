import { wrongAnswer } from './helpers/answers';
import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { expectedSeconds, isRapid, rapidFloorSeconds, wpmAt } from '../src/engine/expected-time';
import { advance, currentExpected, currentItem, dismissTip, emptyApp, finishSession, onOpen, pick, RESUME_WINDOW_MS, startSession, tick, type AppState } from '../src/engine/session';
import { loadState, migrate, saveState, STATE_KEY } from '../src/engine/store';
import { sessionXp, type SessionAnswer } from '../src/engine/xp';
import type { ActivityRef, CompletionMetrics, TimebackAdapter, TimeWindow } from '../src/timeback/adapter';
import { emptyProgress, recordRun } from '../src/engine/progress';
import { RULES_VERSION } from '../src/engine/srs';

const b = bank();
const T0 = Date.UTC(2026, 0, 5, 15);

class FakeAdapter implements TimebackAdapter {
  completions: { activity: ActivityRef; metrics: CompletionMetrics }[] = [];
  timeSpent(_a: ActivityRef, _w: TimeWindow) {}
  completed(activity: ActivityRef, metrics: CompletionMetrics) {
    this.completions.push({ activity, metrics });
  }
}

class MemStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

/** Answer the current question right (or wrong) after `secs`, and go on. */
function answer(app: AppState, right: boolean, at: number, secs?: number) {
  const item = currentItem(app.session, b)!;
  const ms = (secs ?? currentExpected(app.session!, b)) * 1000;
  const choice = right ? item.question.answer : wrongAnswer(item.question);
  let r = pick(dismissTip(app), choice, ms, at, b);
  if (!right) r = pick(r.app, item.question.answer, ms, at, b);
  return advance(r.app, at, b);
}

describe('expected time and XP', () => {
  it('reading rates follow the grade table', () => {
    expect(wpmAt(1)).toBe(60);
    expect(wpmAt(2)).toBe(115);
    expect(wpmAt(4)).toBe(147);
    expect(wpmAt(2.5)).toBeCloseTo(122.5, 5);
  });

  it('passage reading time is counted once per passage', () => {
    const item = b.items.find((i) => i.band === 'T3')!;
    const first = expectedSeconds(item, false);
    const later = expectedSeconds(item, true);
    expect(first - later).toBeGreaterThan(20);
  });

  const at = (correct: boolean, secs: number, expected: number, floor = 2): SessionAnswer => ({ correct, rapid: isRapid(secs * 1000, floor, correct), ms: secs * 1000, expectedSeconds: expected });

  it('an average-pace reader at 85% earns about 13 XP in 15 minutes', () => {
    const answers: SessionAnswer[] = [];
    let t = 0;
    for (let i = 0; t < 900; i++) {
      answers.push(at(i % 20 !== 3 && i % 20 !== 9 && i % 20 !== 15, 30, 30));
      t += 30;
    }
    const xp = sessionXp(answers);
    expect(Math.abs(xp.accuracy - 0.85)).toBeLessThan(0.03);
    expect(xp.xp).toBeGreaterThanOrEqual(12);
    expect(xp.xp).toBeLessThanOrEqual(14);
    expect(xp.speed).toBeCloseTo(1, 5);
  });

  it('a 3x-pace accurate reader earns about 40', () => {
    const answers: SessionAnswer[] = [];
    for (let t = 0, i = 0; t < 900; i++, t += 10) answers.push(at(i % 10 !== 0, 10, 30));
    const xp = sessionXp(answers);
    expect(xp.xp).toBeGreaterThanOrEqual(38);
    expect(xp.xp).toBeLessThanOrEqual(44);
    expect(xp.speed).toBeCloseTo(3, 5);
  });

  it('a fluent reader answering one-sentence items in 5 to 9 seconds is not flagged and earns XP', () => {
    // A one-sentence item with short choices: the shortest T0 question in the bank
    // (templates or real text; templates retire once real text covers the skill).
    // Longer T0 questions have a higher floor, as they should; the next test covers those.
    const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
    const size = (i: (typeof b.items)[number]) => words(i.question.prompt) + i.question.choices.reduce((a, c) => a + words(c.text), 0) + words(i.question.sentences.map((x) => x.text).join(' '));
    const item = [...b.byTarget.get('details.exact-match@T0')!].sort((x, y) => size(x) - size(y))[0];
    const floor = rapidFloorSeconds(item, false);
    expect(floor).toBeLessThan(5);
    const answers = [5, 6, 7, 8, 9, 5, 6, 7, 8, 9].map((secs) => at(true, secs, expectedSeconds(item, false), floor));
    expect(answers.some((a) => a.rapid)).toBe(false);
    expect(sessionXp(answers, 75).xp).toBeGreaterThan(0);
  });

  it('every T0 and T1 item can be answered by a fluent reader (250 words a minute) without being flagged', () => {
    const words = (t: string) => t.replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;
    for (const item of b.items.filter((i) => i.band === 'T0' || i.band === 'T1')) {
      const q = item.question;
      const n = words(q.sentences.map((s) => s.text).join(' ')) + words(q.prompt) + q.choices.reduce((a, c) => a + words(c.text), 0);
      const fluentSecs = (n / 250) * 60 + 1.5;
      expect(isRapid(fluentSecs * 1000, rapidFloorSeconds(item, false)), item.id).toBe(false);
    }
  });

  it('the floor is half of the words at 400 wpm plus a second, at least 0.75 s; short texts count only the question', () => {
    const words = (t: string) => t.replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;
    const qw = (i: (typeof b.items)[number]) => words(i.question.prompt) + i.question.choices.reduce((a, c) => a + words(c.text), 0);
    const t0 = b.byTarget.get('details.exact-match@T0')![0];
    expect(rapidFloorSeconds(t0, false)).toBeCloseTo(Math.max(0.75, 0.5 * ((qw(t0) / 400) * 60 + 1)), 5);
    const long = b.items.find((i) => i.band === 'T3')!;
    const n = words(long.question.sentences.map((s) => s.text).join(' ')) + qw(long);
    expect(rapidFloorSeconds(long, false)).toBeCloseTo(0.5 * ((n / 400) * 60 + 1), 5);
    expect(rapidFloorSeconds(long, true)).toBeLessThan(rapidFloorSeconds(long, false));
  });

  it('a fast right answer is never a guess unless it is impossible (under a second)', () => {
    expect(isRapid(1200, 5, true)).toBe(false);
    expect(isRapid(600, 5, true)).toBe(true);
    expect(isRapid(1200, 5, false)).toBe(true);
  });

  it('impossible answers earn nothing and trip the rapid-guess limit', () => {
    const answers = Array.from({ length: 10 }, () => at(true, 0.5, 30, 2));
    expect(answers.every((a) => a.rapid)).toBe(true);
    const xp = sessionXp(answers);
    expect(xp.xp).toBe(0);
    expect(xp.reason).toMatch(/too fast/);
  });

  it('a session pays at most 4 XP per focused minute', () => {
    const answers = Array.from({ length: 30 }, () => at(true, 10, 60));
    expect(sessionXp(answers).xp).toBe(33);
    const capped = sessionXp(answers, 5 * 60);
    expect(capped.xp).toBe(20);
    expect(capped.capped).toBe(true);
  });

  it('a session under 80% earns nothing; no misses earns a 10% bonus', () => {
    expect(sessionXp([at(true, 30, 30), at(false, 30, 30), at(false, 30, 30)]).xp).toBe(0);
    const perfect = sessionXp(Array.from({ length: 20 }, () => at(true, 30, 30)));
    expect(perfect.bonus).toBe(1);
    expect(perfect.xp).toBe(11);
  });
});

describe('sessions', () => {
  it('answers update the model and are kept; questions on a passage share its reading time', () => {
    let app = startSession(emptyApp(), 15, T0, b);
    const runId = app.session!.runId;
    for (let i = 0; i < 6; i++) app = answer(app, true, T0 + i * 30_000).app;
    expect(app.session!.runId).toBe(runId);
    expect(app.session!.answers).toHaveLength(6);
    expect(Object.keys(app.learner.estimates).length).toBeGreaterThan(0);
  });

  it('when time is up she finishes the question she is on, then the session ends', () => {
    let app = startSession(emptyApp(), 5, T0, b);
    app = tick(app, 5 * 60, T0 + 1000);
    const item = currentItem(app.session, b)!;
    const r = pick(app, item.question.answer, 20_000, T0 + 2000, b);
    expect(r.app.session!.answers).toHaveLength(1);
    expect(advance(r.app, T0 + 3000, b).done).toBe(true);
  });

  it('finishing reports once, by runId, with session metrics', () => {
    const tb = new FakeAdapter();
    let app = startSession(emptyApp(), 15, T0, b);
    for (let i = 0; i < 8; i++) app = answer(app, true, T0 + i * 30_000).app;
    const run = app.session!.runId;
    const done = finishSession(app, T0 + 600_000, 'time', tb, b);
    expect(tb.completions).toHaveLength(1);
    expect(tb.completions[0].activity).toMatchObject({ id: 'reading-practice', runId: run });
    expect(tb.completions[0].activity.name).toMatch(/^Reading practice, 15 min/);
    expect(tb.completions[0].metrics).toMatchObject({ totalQuestions: 8, correctQuestions: 8 });
    expect(tb.completions[0].metrics.expectedXp).toBeGreaterThan(0);
    expect(done.app.totalXp).toBe(done.summary!.xp.xp);
    // Finishing again (e.g. a second tab) never reports twice.
    finishSession({ ...done.app, session: app.session }, T0 + 700_000, 'auto', tb, b);
    expect(tb.completions).toHaveLength(1);
  });

  it('a session with no answers is never reported', () => {
    const tb = new FakeAdapter();
    const app = startSession(emptyApp(), 15, T0, b);
    const r = finishSession(app, T0 + 1000, 'auto', tb, b);
    expect(tb.completions).toHaveLength(0);
    expect(r.app.session).toBeUndefined();
  });

  it('early exit: same XP rules on the focused time so far, all progress kept', () => {
    const tb = new FakeAdapter();
    let app = startSession(emptyApp(), 20, T0, b);
    for (let i = 0; i < 10; i++) app = answer(app, i !== 4, T0 + i * 30_000).app;
    app = tick(app, 8 * 60, T0 + 480_000);
    const progressBefore = app.learner.progress;
    const r = finishSession(app, T0 + 480_000, 'early', tb, b);
    expect(r.summary!.early).toBe(true);
    expect(r.summary!.completedTime).toBe(false);
    expect(r.summary!.focusedMinutes).toBe(8);
    expect(r.summary!.xp.accuracy).toBe(0.9);
    expect(r.summary!.xp.xp).toBeGreaterThan(0);
    expect(r.app.learner.progress).toBe(progressBefore);
  });
});

describe('persistence', () => {
  it('saves after each answer; a reload restores the session mid-passage', () => {
    const store = new MemStorage();
    let app = startSession(emptyApp(), 15, T0, b);
    app = answer(app, true, T0 + 10_000).app;
    saveState(app, store);
    const loaded = loadState(store, T0 + 20_000, b);
    expect(loaded).toEqual(JSON.parse(JSON.stringify(app)));
    expect(currentItem(loaded.session, b)!.id).toBe(currentItem(app.session, b)!.id);
    expect(store.data.has(`${STATE_KEY}:tmp`)).toBe(false);
  });

  it('corrupted storage falls back safely: temp copy first, then a fresh start', () => {
    const store = new MemStorage();
    const app = startSession(emptyApp(), 10, T0, b);
    store.setItem(STATE_KEY, '{"version":3,"learner":');
    store.setItem(`${STATE_KEY}:tmp`, JSON.stringify(app));
    expect(loadState(store, T0, b).session!.runId).toBe(app.session!.runId);
    store.setItem(`${STATE_KEY}:tmp`, 'garbage');
    expect(loadState(store, T0, b)).toEqual(emptyApp());
    store.setItem(STATE_KEY, JSON.stringify({ version: 2 }));
    expect(loadState(store, T0, b)).toEqual(emptyApp());
  });

  it('back within 30 minutes in the same tab: the same session resumes', () => {
    const tb = new FakeAdapter();
    let app = startSession(emptyApp(), 15, T0, b);
    app = answer(app, true, T0 + 10_000).app;
    const r = onOpen(app, app.session!.lastActiveAt + RESUME_WINDOW_MS - 1000, true, tb, b);
    expect(r.resumed).toBe(true);
    expect(r.app.session!.runId).toBe(app.session!.runId);
    expect(tb.completions).toHaveLength(0);
  });

  it('after 30 minutes, or from a closed tab: auto-finished with exactly one completion event', () => {
    for (const [later, sameTab] of [[RESUME_WINDOW_MS + 60_000, true], [60_000, false]] as const) {
      const tb = new FakeAdapter();
      let app = startSession(emptyApp(), 15, T0, b);
      for (let i = 0; i < 5; i++) app = answer(app, true, T0 + i * 20_000).app;
      app = tick(app, 180, T0 + 100_000);
      const r = onOpen(app, app.session!.lastActiveAt + later, sameTab, tb, b);
      expect(r.resumed).toBe(false);
      expect(r.app.session).toBeUndefined();
      expect(tb.completions).toHaveLength(1);
      expect(r.app.lastAuto).toMatchObject({ minutes: 3 });
      // Opening again doesn't report again.
      onOpen(r.app, T0 + 10 * RESUME_WINDOW_MS, false, tb, b);
      expect(tb.completions).toHaveLength(1);
    }
  });
});

describe('migration from the lesson ladder', () => {
  it('passed lessons give their skills a start on the evidence (3 right), not mastery', () => {
    let old = emptyProgress();
    for (const id of ['L01a', 'L02a', 'L03a', 'L04b', 'L04c', 'L05a', 'N01a']) old = recordRun(old, id, { passed: true, accuracy: 0.9, xp: 3 });
    const app = migrate(old, T0, b);
    expect(app.totalXp).toBe(21);
    expect(app.rulesVersion).toBe(RULES_VERSION);
    expect(app.learner.progress['details.exact-match@T0']).toMatchObject({ status: 'developing', correct: 3 });
    expect(app.learner.progress['details.key-details@T2'].status).toBe('developing');
    expect(app.learner.progress['central.main-idea@T2']).toBeUndefined();
  });

  it('loads old progress from storage when there is no new state', () => {
    const store = new MemStorage();
    store.setItem('reading-bridge:progress:v2', JSON.stringify(recordRun(emptyProgress(), 'L01a', { passed: true, accuracy: 1, xp: 2 })));
    const app = loadState(store, T0, b);
    expect(app.learner.progress['details.exact-match@T0'].status).toBe('developing');
  });
});

describe('statuses saved under older rules', () => {
  const node = 'details.exact-match@T0';
  const items = b.byTarget.get(node)!;
  const reviewing = (correct: number, passages: string[], extra = {}) =>
    ({ status: 'reviewing', firstSeenAt: T0, lastPracticed: T0, correct, passages, attemptsTarget: correct, seenTarget: correct, seenComponent: 0, intervalDays: 1, due: T0 + 86_400_000, lastReviewAt: T0, passedGaps: [], consecutiveMisses: 0, implicitCredit: 0, speed: 1, developedAt: T0, ...extra }) as never;
  const saved = (rulesVersion: number | undefined, progress: Record<string, unknown>) => {
    const store = new MemStorage();
    const app = emptyApp();
    store.setItem('reading-bridge:state:v3', JSON.stringify({ ...app, rulesVersion, learner: { ...app.learner, progress, estimates: { [node]: { theta: 3, variance: 0.3, updatedAt: T0 } } } }));
    return loadState(store, T0, b);
  };

  it('a skill developed on 3 right under the old rules goes back to developing on load, estimates kept', () => {
    const app = saved(undefined, { [node]: reviewing(3, ['a', 'b']) });
    expect(app.rulesVersion).toBe(RULES_VERSION);
    expect(app.learner.progress[node]).toMatchObject({ status: 'developing', correct: 3, intervalDays: 0 });
    expect(app.learner.progress[node].developedAt).toBeUndefined();
    expect(app.learner.estimates[node].theta).toBe(3);
  });

  it('one with the evidence the current rules ask for stays developed', () => {
    expect(saved(undefined, { [node]: reviewing(6, ['a', 'b']) }).learner.progress[node].status).toBe('reviewing');
  });

  it('a skill placed by a harder one stays only if that one has its evidence now', () => {
    const harder = 'details.find-stated@T1';
    const by = b.byTarget.get(harder)![0].id;
    const placed = reviewing(0, [], { placedAt: T0, placedBy: by });
    expect(saved(undefined, { [node]: placed, [harder]: reviewing(1, ['x']) }).learner.progress[node].status).toBe('developing');
    expect(saved(undefined, { [node]: placed, [harder]: reviewing(5, ['x', 'y']) }).learner.progress[node].status).toBe('reviewing');
  });

  it('a state already under the current rules is left alone', () => {
    expect(saved(RULES_VERSION, { [node]: reviewing(3, ['a', 'b']) }).learner.progress[node].status).toBe('reviewing');
    expect(items.length).toBeGreaterThan(5);
  });
});
