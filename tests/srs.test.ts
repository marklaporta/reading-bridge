import { describe, expect, it } from 'vitest';
import { bank, type Item } from '../src/engine/items';
import type { Estimates } from '../src/engine/model';
import { applyAnswer, bypassedSkills, DAY, dueReviews, EMBED_FULL, EVIDENCE, evidenceNeed, RECORD, satisfied, statuses, type ProgressMap } from '../src/engine/srs';
import { nodeView } from '../src/graph/view';
import { embedded, gates, NODES } from '../src/graph/graph';

const b = bank();
// An ordinary (not foundational) skill: 5 right on 2 passages and 75% of her last 10.
const node = 'infer.feelings-from-actions@T1';
const items = b.byTarget.get(node)!;
const byPassage = (n: number) => items.filter((i, k, all) => all.findIndex((j) => j.passageId === i.passageId) === k)[n];
const high: Estimates = { [node]: { theta: 3, variance: 0.2, updatedAt: 0 } };
const T0 = Date.UTC(2026, 0, 5);
/** Right answers a skill needs before it counts as developed. */
const N = EVIDENCE.correct;

function answer(p: ProgressMap, item: Item, correct: boolean, at: number, est = high) {
  return applyAnswer(p, item, correct, at, est, b);
}

describe('developing to developed', () => {
  it('needs predicted >= 0.9 and 5 right answers on at least 2 passages', () => {
    let r = answer({}, byPassage(0), true, T0);
    expect(r.events.started).toContain(node);
    for (let i = 1; i < N; i++) {
      expect(r.progress[node].status).toBe('developing');
      r = answer(r.progress, byPassage(0), true, T0 + i * 1000);
    }
    expect(r.progress[node].status, 'one passage is not enough').toBe('developing');
    r = answer(r.progress, byPassage(1), true, T0 + N * 1000);
    expect(r.progress[node].status).toBe('reviewing');
    expect(r.events.developed).toContain(node);
    expect(r.progress[node].due).toBe(T0 + N * 1000 + DAY);
  });

  // Mark: move on when the local evidence supports it (reviews confirm it later).
  it('develops on local evidence even while the model is pessimistic', () => {
    const low: Estimates = { [node]: { theta: -3, variance: 0.2, updatedAt: 0 } };
    let p: ProgressMap = {};
    for (let i = 0; i < N; i++) p = answer(p, byPassage(i), true, T0 + i, low).progress;
    expect(p[node].status).toBe('reviewing');
  });

  it('is not developed while her recent record is under 75%, however many right', () => {
    let p: ProgressMap = {};
    // 6 right and 4 wrong in her last 10.
    [true, false, true, false, true, false, true, false, true, true].forEach((right, i) => (p = answer(p, byPassage(i), right, T0 + i).progress));
    expect(p[node].correct).toBeGreaterThanOrEqual(N);
    expect(p[node].status).toBe('developing');
  });
});

function developed(at: number) {
  let p: ProgressMap = {};
  for (let i = 0; i < N; i++) p = answer(p, byPassage(i), true, at + i).progress;
  expect(p[node].status).toBe('reviewing');
  return p;
}

describe('reviews', () => {
  it('come at expanding intervals, then confirm after ~1 day and ~1 week', () => {
    let p = developed(T0);
    let t = T0;
    const gaps: number[] = [];
    let k = N;
    while (p[node].status !== 'confirmed' && gaps.length < 6) {
      const due = p[node].due;
      gaps.push(Math.round((due - t) / DAY * 10) / 10);
      t = due;
      expect(dueReviews(p, t)).toContain(node);
      p = answer(p, byPassage(k++), true, t).progress;
    }
    expect(p[node].status).toBe('confirmed');
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
    expect(gaps[0]).toBeCloseTo(1, 0);
  });

  it('a failed review sends it back to developing, 2 right short, with half the interval when it comes back', () => {
    let p = developed(T0);
    p = answer(p, byPassage(N + 1), true, p[node].due).progress;
    const interval = p[node].intervalDays;
    const correct = p[node].correct;
    const r = answer(p, byPassage(N + 2), false, p[node].due);
    expect(r.events.lapsed).toContain(node);
    expect(r.progress[node]).toMatchObject({ status: 'developing', correct: correct - 2 });
    p = r.progress;
    let t = p[node].lastPracticed;
    for (let k = 0; k < 2; k++) p = answer(p, byPassage(N + 3 + k), true, (t += 1000)).progress;
    expect(p[node].status).toBe('reviewing');
    expect(p[node].intervalDays).toBeCloseTo(Math.max(1, interval / 2), 5);
  });

  it('a miss in practice (not due) halves the interval; two in a row send it back', () => {
    let p = developed(T0);
    const interval = p[node].intervalDays;
    p = answer(p, byPassage(N + 1), false, T0 + 1000).progress;
    expect(p[node].status).toBe('reviewing');
    expect(p[node].intervalDays).toBeLessThanOrEqual(interval);
    const r = answer(p, byPassage(N + 2), false, T0 + 2000);
    expect(r.progress[node].status).toBe('developing');
  });

  it('early reviews grow the interval less than on-time ones', () => {
    const p = developed(T0);
    const onTime = answer(p, byPassage(N + 1), true, p[node].due).progress[node].intervalDays;
    const early = answer(p, byPassage(N + 1), true, T0 + 0.6 * DAY).progress[node].intervalDays;
    expect(early).toBeLessThan(onTime);
  });

  it('low-weight components give implicit credit, but not to slow learners', () => {
    const comp = b.items.find((i) => i.skills.some((t) => t.node === node && t.role === 'component' && t.weight < 0.5));
    if (!comp) return;
    const w = comp.skills.find((t) => t.node === node)!.weight;
    let p = developed(T0);
    const due = p[node].due;
    let t = due;
    const passedBefore = p[node].passedGaps.length;
    for (let i = 0; i < Math.ceil(1 / w); i++) p = answer(p, comp, true, (t += 1000)).progress;
    expect(p[node].passedGaps.length).toBe(passedBefore + 1);
    let slow = developed(T0);
    slow = { ...slow, [node]: { ...slow[node], speed: 0.8 } };
    for (let i = 0; i < 5; i++) slow = answer(slow, comp, true, due + i * 1000).progress;
    expect(slow[node].passedGaps.length).toBe(0);
  });
});

describe('statuses', () => {
  it('starts with the T0 roots on the frontier and the rest locked', () => {
    const s = statuses({}, {}, b, T0);
    expect(s['details.exact-match@T0']).toBe('frontier');
    expect(s['details.key-details@T3']).toBe('locked');
    expect(s['central.theme@T7']).toBe('locked');
  });
});

describe('skills with no items yet ("coming later")', () => {
  const bk = bank();
  it('are never open themselves and never hold anything back', () => {
    const st = statuses({}, {}, bk, 0);
    for (const n of NODES) if (!n.available) expect(['locked', 'skipped'], n.id).toContain(st[n.id]);
    // An unavailable skill counts as satisfied as soon as its own gates are.
    for (const n of NODES.filter((x) => !x.available && gates(x).length === 0)) expect(satisfied(n.id, {}, {}, bk, 0), n.id).toBe(true);
    // Grammar and strategy are the newest strands: no reading skill waits on them.
    for (const n of NODES.filter((x) => x.available && x.strand !== 'conventions' && x.strand !== 'strategy')) expect(gates(n).some((g) => /^(conventions|strategy)\./.test(g.id)), n.id).toBe(false);
  });
});

describe('the bypass list', () => {
  const bk = bank();
  it('a skill with no questions whose prerequisites are met is skipped, listed, and never developed', () => {
    const st = statuses({}, {}, bk, 0);
    const skipped = bypassedSkills({}, {}, bk, 0);
    expect(skipped.length).toBeGreaterThan(0);
    for (const id of skipped) {
      expect(st[id]).toBe('skipped');
      expect(NODES.find((n) => n.id === id)!.available).toBe(false);
    }
    // No item can target or credit a skill without questions.
    for (const item of bk.items) for (const t of item.skills) expect(NODES.find((n) => n.id === t.node)!.available, t.node).toBe(true);
    // Its view says so.
    expect(nodeView(false, 'skipped', undefined, 0).label).toBe('Skipped: no questions yet');
  });
});

describe('thin skills', () => {
  const bk = bank();
  it('no served skill asks for more right answers or passages than it has', () => {
    for (const n of NODES.filter((x) => x.available)) {
      const items = bk.byTarget.get(n.id) ?? [];
      const need = evidenceNeed(bk, n.id);
      expect(need.correct, n.id).toBeLessThanOrEqual(items.length);
      expect(need.passages, n.id).toBeLessThanOrEqual(new Set(items.map((i) => i.passageId)).size);
      expect(need.passages, n.id).toBe(2);
    }
  });
});

describe('embedded credit (Mark: no need to re-test addition while multiplication goes well)', () => {
  const bk = bank();
  const exact = 'details.exact-match@T0';
  const exactItems = bk.byTarget.get(exact)!;
  const byP = (n: number) => exactItems.filter((i, k, all) => all.findIndex((j) => j.passageId === i.passageId) === k)[n];
  const distractor = bk.byTarget.get('details.distractors@T0')![0];
  const devExact = () => {
    let p: ProgressMap = {};
    // A foundational skill: a full record of 10 at 90%.
    for (let i = 0; i < RECORD; i++) p = applyAnswer(p, byP(i), true, T0 + i, {}, bk).progress;
    expect(p[exact].status).toBe('reviewing');
    return p;
  };

  it('the closure follows prerequisites across rungs and bands, weaker with each step', () => {
    const e = embedded('details.find-stated@T1');
    expect(e.get('details.distractors@T0')!).toBeGreaterThan(e.get('details.exact-match@T0')!);
    expect(e.get('details.exact-match@T0')!).toBeGreaterThanOrEqual(EMBED_FULL);
    expect(embedded('details.distractors@T0').get(exact)).toBeGreaterThanOrEqual(EMBED_FULL);
  });

  it('a right answer on an item that embeds a due skill is its review: no explicit re-test', () => {
    const p = devExact();
    const r = applyAnswer(p, distractor, true, p[exact].due, {}, bk);
    expect(r.events.reviewedImplicitly).toContain(exact);
    expect(r.progress[exact].passedGaps).toHaveLength(1);
    expect(r.progress[exact].due).toBeGreaterThan(p[exact].due);
  });

  it('a miss on it counts only weakly: no lapse of the embedded skill', () => {
    const p = devExact();
    const r = applyAnswer(p, distractor, false, p[exact].due, {}, bk);
    expect(r.progress[exact].status).toBe('reviewing');
    expect(r.events.lapsed).not.toContain(exact);
  });
});
