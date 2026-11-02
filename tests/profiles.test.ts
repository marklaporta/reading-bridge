import { describe, expect, it } from 'vitest';
import { bank } from '../src/engine/items';
import { addProfile, deleteProfile, INDEX_KEY, initialReader, loadIndex, loadProfileState, profileKey, saveProfileState, seedBandFor, switchReader } from '../src/engine/profiles';
import { advance, currentItem, dismissTip, emptyApp, pick, startSession, type AppState } from '../src/engine/session';
import { saveState, STATE_KEY } from '../src/engine/store';
import { emptyProgress, recordRun } from '../src/engine/progress';
import type { ActivityRef, CompletionMetrics, Learner, TimebackAdapter } from '../src/timeback/adapter';

const b = bank();
const T0 = Date.UTC(2026, 0, 5, 15);

class Mem {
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

class Adapter implements TimebackAdapter {
  learner?: Learner;
  completions: { activity: ActivityRef; metrics: CompletionMetrics; actor?: Learner }[] = [];
  timeSpent() {}
  completed(activity: ActivityRef, metrics: CompletionMetrics) {
    this.completions.push({ activity, metrics, actor: this.learner });
  }
  setLearner(l: Learner) {
    this.learner = l;
  }
}

function answerSome(app: AppState, n: number, at: number) {
  for (let i = 0; i < n; i++) {
    const item = currentItem(app.session, b)!;
    app = advance(pick(dismissTip(app), item.question.answer, 30_000, at + i * 1000, b).app, at + i * 1000, b).app;
  }
  return app;
}

describe('reader profiles', () => {
  it('first run with no data: no profiles yet, the picker asks who is reading', () => {
    const s = new Mem();
    const ix = loadIndex(s, T0, b);
    expect(ix.profiles).toEqual([]);
    expect(s.data.has(INDEX_KEY)).toBe(true);
    expect(initialReader(ix, null)).toBeUndefined();
  });

  it('migrates old single-user lesson progress into a profile named Reader', () => {
    const s = new Mem();
    s.setItem('reading-bridge:progress:v2', JSON.stringify(recordRun(emptyProgress(), 'L01a', { passed: true, accuracy: 1, xp: 3 })));
    const ix = loadIndex(s, T0, b);
    expect(ix.profiles.map((p) => p.name)).toEqual(['Reader']);
    const app = loadProfileState(ix.profiles[0].id, s, T0);
    expect(app.totalXp).toBe(3);
    expect(app.learner.progress['details.exact-match@T0'].status).toBe('developing');
    // The only reader, and the last one: straight in.
    expect(initialReader(ix, null)).toBe(ix.profiles[0].id);
    // Runs once: a second load doesn't make another profile.
    expect(loadIndex(s, T0, b).profiles).toHaveLength(1);
  });

  it('keeps the name old single-user progress was saved with', () => {
    const s = new Mem();
    s.setItem('reading-bridge:progress:v2', JSON.stringify({ ...emptyProgress(), learnerName: 'Sam' }));
    expect(loadIndex(s, T0, b).profiles.map((p) => p.name)).toEqual(['Sam']);
  });

  it('migrates single-user adaptive state, session and all', () => {
    const s = new Mem();
    const app = answerSome(startSession(emptyApp(), 15, T0, b), 3, T0);
    saveState(app, s, STATE_KEY);
    const ix = loadIndex(s, T0, b);
    const moved = loadProfileState(ix.profiles[0].id, s, T0);
    expect(moved.session!.runId).toBe(app.session!.runId);
    expect(moved.session!.answers).toHaveLength(3);
  });

  it('two profiles keep independent progress', () => {
    const s = new Mem();
    let ix = loadIndex(s, T0, b);
    const a = addProfile(ix, { name: 'Reader' }, s, T0);
    ix = a.index;
    const c = addProfile(ix, { name: 'Leo' }, s, T0);
    ix = c.index;
    const ka = answerSome(startSession(loadProfileState(a.profile.id, s), 10, T0, b), 4, T0);
    saveProfileState(a.profile.id, ka, s);
    expect(loadProfileState(a.profile.id, s).session!.answers).toHaveLength(4);
    expect(loadProfileState(c.profile.id, s).session).toBeUndefined();
    expect(loadProfileState(c.profile.id, s).learner.progress).toEqual({});
    expect(initialReader(ix, null)).toBeUndefined();
  });

  it('switching mid-session ends that session once, like an early exit, as the right reader', () => {
    const s = new Mem();
    let ix = loadIndex(s, T0, b);
    const a = addProfile(ix, { name: 'Reader' }, s, T0);
    const c = addProfile(a.index, { name: 'Leo' }, s, T0);
    ix = c.index;
    const tb = new Adapter();
    tb.setLearner({ id: a.profile.studentId, email: 'k', name: 'Reader' });
    const ka = answerSome(startSession(loadProfileState(a.profile.id, s), 10, T0, b), 5, T0);
    const r = switchReader(ix, { id: a.profile.id, app: ka }, c.profile.id, tb, s, T0 + 60_000);
    expect(tb.completions).toHaveLength(1);
    expect(tb.completions[0].actor?.name).toBe('Reader');
    expect(tb.completions[0].metrics.totalQuestions).toBe(5);
    expect(r.summary?.early).toBe(true);
    expect(tb.learner?.name).toBe('Leo');
    expect(r.index.last).toBe(c.profile.id);
    const first = loadProfileState(a.profile.id, s);
    expect(first.session).toBeUndefined();
    expect(first.lastSummary?.runId).toBe(ka.session!.runId);
    // Switching back doesn't report the first reader's session again.
    switchReader(r.index, { id: c.profile.id, app: r.app }, a.profile.id, tb, s, T0 + 120_000);
    expect(tb.completions).toHaveLength(1);
  });

  it('deleting one reader leaves the other intact', () => {
    const s = new Mem();
    const a = addProfile(loadIndex(s, T0, b), { name: 'Reader' }, s, T0);
    const c = addProfile(a.index, { name: 'Leo' }, s, T0);
    saveProfileState(a.profile.id, answerSome(startSession(loadProfileState(a.profile.id, s), 10, T0, b), 2, T0), s);
    const ix = deleteProfile(c.index, c.profile.id, s);
    expect(ix.profiles.map((p) => p.name)).toEqual(['Reader']);
    expect(s.data.has(profileKey(c.profile.id))).toBe(false);
    expect(loadProfileState(a.profile.id, s).session!.answers).toHaveLength(2);
  });

  it('a grade hint seeds one band below that grade, never higher', () => {
    expect(seedBandFor(3)).toBe('T2');
    expect(seedBandFor(1)).toBeUndefined();
    const s = new Mem();
    const r = addProfile(loadIndex(s, T0, b), { name: 'Mia', grade: 3 }, s, T0);
    const est = loadProfileState(r.profile.id, s).learner.estimates;
    expect(est['details.key-details@T2']).toBeDefined();
    expect(est['details.key-details@T3']).toBeUndefined();
  });
});

describe('start over', () => {
  it('clears one reader to a fresh start, keeps name, picture and session length, leaves others alone, never re-imports old progress', async () => {
    const { startOver } = await import('../src/engine/profiles');
    const { statuses } = await import('../src/engine/srs');
    const s = new Mem();
    // Old single-user lesson progress, imported into the first profile on first run.
    s.setItem('reading-bridge:progress:v2', JSON.stringify(recordRun(recordRun(emptyProgress(), 'L01a', { passed: true, accuracy: 1, xp: 3 }), 'L06a', { passed: true, accuracy: 1, xp: 5 })));
    let ix = loadIndex(s, T0, b);
    const first = ix.profiles[0];
    const leo = addProfile(ix, { name: 'Leo' }, s, T0);
    ix = leo.index;
    let ka = answerSome(startSession(loadProfileState(first.id, s), 20, T0, b), 3, T0);
    saveProfileState(first.id, ka, s);
    saveProfileState(leo.profile.id, answerSome(startSession(loadProfileState(leo.profile.id, s), 10, T0, b), 2, T0), s);
    const tb = new Adapter();
    const r = startOver(ix, first.id, s, T0 + 1000);
    expect(tb.completions).toHaveLength(0);
    ka = loadProfileState(first.id, s, T0 + 2000);
    expect(ka).toMatchObject({ learnerName: 'Reader', totalXp: 0, minutes: 20, reported: [] });
    expect(ka.session).toBeUndefined();
    expect(ka.learner.progress).toEqual({});
    expect(ka.learner.estimates).toEqual({});
    expect(ka.learner.history).toEqual({});
    expect(ka.learner.remediation.episodes).toEqual([]);
    expect(r.index.profiles.find((p) => p.id === first.id)).toEqual(first);
    // Leo untouched.
    expect(loadProfileState(leo.profile.id, s).session!.answers).toHaveLength(2);
    // Reload: nothing re-migrated, legacy keys gone.
    expect(s.getItem('reading-bridge:progress:v2')).toBeNull();
    const again = loadIndex(s, T0 + 3000, b);
    expect(again.profiles.map((p) => p.name)).toEqual(['Reader', 'Leo']);
    expect(loadProfileState(first.id, s).learner.progress).toEqual({});
    // Starts at T0 with nothing developed.
    const st = statuses(ka.learner.progress, ka.learner.estimates, b, T0);
    expect(Object.values(st).filter((x) => x === 'reviewing' || x === 'confirmed')).toHaveLength(0);
    expect(currentItem(startSession(ka, 15, T0, b).session, b)!.band).toBe('T0');
  });
});
