import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Passage } from '../src/components/Passage';
import bridge from '../src/content/bridge/bank.json';
import { bank } from '../src/engine/items';
import { emptyLearner, recordAnswer } from '../src/engine/learner';
import { candidates, probeNode } from '../src/engine/scheduler';
import { applyAnswer, bridgePractised, BRIDGE_RIGHT, DAY, gatesHeld, satisfied, statuses, type ProgressMap } from '../src/engine/srs';
import { gates, GATE_WEIGHT, levelNode, NODE, NODES, T2_BRIDGE } from '../src/graph/graph';
import { makeLearner, runDays } from './helpers/sim';
// @ts-expect-error: shared checks are plain JS, also used by the mining pipeline
import { choiceProblems, giveawayProblems, lengthProblems, wordsOf } from '../scripts/mine/checks.mjs';

const b = bank();
const now = Date.UTC(2026, 0, 5);
const bridgePassages = new Set(bridge.passages.map((p) => p.id));

describe('new reading demands at T2 length', () => {
  it('loads at least 20 real-text questions on 10 short passages for each demand', () => {
    for (const id of T2_BRIDGE) {
      expect(NODE[id]?.available, id).toBe(true);
      const items = (b.byTarget.get(id) ?? []).filter((i) => bridgePassages.has(i.passageId));
      expect(items.length, id).toBeGreaterThanOrEqual(20);
      expect(new Set(items.map((i) => i.passageId)).size, id).toBeGreaterThanOrEqual(10);
      for (const item of items) {
        const p = b.passages.get(item.passageId)!;
        expect(p.band).toBe('T2');
        expect(p.origin).toBe('mined');
        expect(p.words).toBeGreaterThanOrEqual(60);
        expect(p.words).toBeLessThanOrEqual(120);
        expect(p.sourceUrl).toMatch(/^https:\/\/www.gutenberg.org\/ebooks\/\d+$/);
      }
    }
  });

  it('passes all three content checks and has valid evidence after loading', () => {
    for (const p of bridge.passages) {
      const text = (p.texts ?? [p]).flatMap((t) => t.paragraphs.flat()).join(' ');
      expect(p.words, p.id).toBe(wordsOf(text).length);
      for (const q of bridge.items.filter((i) => i.passageId === p.id)) {
        expect([...choiceProblems(q), ...giveawayProblems(text, q), ...lengthProblems('T2', q)], q.id).toEqual([]);
        expect(new Set([q.answer, ...q.lures.map((l) => l[0])]).size, q.id).toBe(4);
        const item = b.byPassage.get(p.id)?.find((i) => i.question.prompt === q.prompt && i.target === q.target);
        expect(item, q.id).toBeDefined();
        const valid = new Set(item!.question.sentences.map((s) => s.id));
        for (const section of item!.question.sections ?? []) for (const row of section.table?.rows ?? []) {
          valid.add(`t:${row.id}`);
          for (const col of section.table!.columns) valid.add(`t:${row.id}:${col.key}`);
        }
        expect(q.evidence.length).toBeGreaterThan(0);
        for (const e of q.evidence) expect(valid.has(e), `${q.id}: ${e}`).toBe(true);
      }
    }
  });

  it('renders opinion pairs separately and informational headings and tables in the existing formats', () => {
    const pairs = b.items.filter((i) => i.target === 'compare.opinion-pairs@T2');
    for (const item of pairs) {
      expect(item.twoTexts).toBe(true);
      expect(item.question.sections).toHaveLength(2);
      expect(item.question.sentences.some((s) => s.id.startsWith('a-'))).toBe(true);
      expect(item.question.sentences.some((s) => s.id.startsWith('b-'))).toBe(true);
    }
    const features = b.items.filter((i) => bridgePassages.has(i.passageId) && i.target === 'structure.text-features@T2');
    expect(features.every((i) => i.question.sentences.some((s) => s.role === 'heading'))).toBe(true);
    const tables = features.filter((i) => i.question.sections?.some((s) => s.table));
    expect(new Set(tables.map((i) => i.passageId)).size).toBeGreaterThanOrEqual(6);
    expect(tables.some((i) => i.question.evidence.some((e) => e.startsWith('t:')))).toBe(true);
    const item = tables.find((i) => i.question.evidence[0].startsWith('t:'))!;
    const html = renderToStaticMarkup(createElement(Passage, { q: item.question, highlight: item.question.evidence }));
    expect(html).toContain('<table>');
    expect(html).toContain('scope="row"');
    expect(html).toContain('<td class="evidence">');
    expect(html).toContain('<h3 class="passage-heading');
    // Headings render once as headings, not again as body paragraphs.
    expect(item.question.sections![0].paragraphs!.flat()).not.toContain('heading');
  });
});

describe('short-text practice before T3', () => {
  const full: ProgressMap = Object.fromEntries(NODES.filter((n) => n.available).map((n) => {
    const fresh = applyAnswer({}, b.byTarget.get(n.id)![0], true, now, {}, b).progress[n.id];
    return [n.id, { ...fresh, status: 'reviewing', correct: 10, passages: ['a', 'b'], recentTarget: [true, true], due: now + DAY }];
  }));
  const lower = () => Object.fromEntries(Object.entries(full).filter(([id]) => ['T0', 'T1', 'T2'].includes(NODE[id].band)));
  const practice = () => {
    let progress: ProgressMap = {};
    for (const id of T2_BRIDGE) {
      const items = b.byTarget.get(id)!;
      const first = items[0];
      const second = items.find((i) => i.passageId !== first.passageId)!;
      for (const item of [first, second]) progress = applyAnswer(progress, item, true, now, {}, b).progress;
    }
    return Object.fromEntries(T2_BRIDGE.map((id) => [id, progress[id]]));
  };

  it('all four are frontier as soon as T2 literal understanding holds, with only soft supporting links', () => {
    const progress = { [levelNode('T2')]: full[levelNode('T2')] };
    const status = statuses(progress, {}, b, now);
    for (const id of T2_BRIDGE) {
      expect(gates(NODE[id]).map((g) => g.id), id).toEqual([levelNode('T2')]);
      expect(gatesHeld(id, {}, {}, b, now), id).toBe(false);
      expect(gatesHeld(id, progress, {}, b, now), id).toBe(true);
      expect(status[id], id).toBe('frontier');
      for (const p of NODE[id].prereqs.filter((p) => p.id !== levelNode('T2'))) expect(p.weight).toBeLessThan(GATE_WEIGHT);
    }
    expect(NODE['words.harder-context@T2'].prereqs.find((p) => p.id === 'words.context-clues@T2')).toMatchObject({ gate: false, weight: 0.3 });
  });

  it('prefers unfinished bridge practice to unrelated T2 work, then drops the boost', () => {
    const progress = lower();
    for (const id of [...T2_BRIDGE, 'pov.fact-opinion@T2']) delete progress[id];
    const cs = candidates({ ...emptyLearner(), progress }, b, now);
    const unrelated = cs.find((c) => c.node === 'pov.fact-opinion@T2')!;
    expect(unrelated).toBeDefined();
    for (const id of T2_BRIDGE) expect(cs.find((c) => c.node === id)!.priority, id).toBeGreaterThan(unrelated.priority);
    Object.assign(progress, practice());
    const after = candidates({ ...emptyLearner(), progress }, b, now);
    for (const id of T2_BRIDGE) expect(after.find((c) => c.node === id)!.priority, id).toBeLessThan(cs.find((c) => c.node === id)!.priority);
  });

  it('requires right target answers in each demand, without declaring them developed', () => {
    const progress = practice();
    expect(bridgePractised(progress)).toBe(true);
    for (const id of T2_BRIDGE) {
      expect(progress[id].status).toBe('developing');
      expect(satisfied(id, progress, {}, b, now), id).toBe(false);
      expect(bridgePractised({ ...progress, [id]: { ...full[id], recentTarget: [] } }), 'component or placement credit').toBe(false);
      expect(bridgePractised({ ...progress, [id]: { ...progress[id], recentTarget: [false, true, false] } }), 'one right is not enough practice').toBe(false);
    }
  });

  it('enforces the same readiness for every T3 skill, started work, reviews and probes', () => {
    const ready = { ...lower(), ...practice() };
    expect(probeNode({ ...emptyLearner(), progress: ready }, b, now)).toBe(levelNode('T3'));
    expect(gatesHeld(levelNode('T3'), { ...full, ...practice() }, {}, b, now)).toBe(true);
    for (const n of NODES.filter((n) => n.band === 'T3')) expect(gatesHeld(n.id, full, {}, b, now), n.id).toBe(true);
    // A T3 version of a particular skill still has its ordinary same-skill gate.
    expect(gatesHeld('words.non-literal@T3', { ...full, ...practice() }, {}, b, now)).toBe(false);
    for (const missing of [...T2_BRIDGE, levelNode('T2')]) {
      const progress = { ...ready };
      delete progress[missing];
      const otherwiseReady = { ...full };
      delete otherwiseReady[missing];
      for (const n of NODES.filter((n) => n.band === 'T3')) expect(gatesHeld(n.id, otherwiseReady, {}, b, now), `${n.id} without ${missing}`).toBe(false);
      expect(probeNode({ ...emptyLearner(), progress }, b, now)).toBeUndefined();
      for (const status of ['developing', 'reviewing'] as const) {
        const started = { ...progress };
        for (const n of NODES.filter((n) => n.band === 'T3' && n.available)) started[n.id] = { ...full[n.id], status, correct: 0, record: [], due: now };
        expect(candidates({ ...emptyLearner(), progress: started }, b, now).filter((c) => NODE[c.node].band === 'T3')).toEqual([]);
      }
    }
  });

  it('an always-right reader meets all four demands at T2 length before T3 by question 70', () => {
    const run = runDays(makeLearner(30, 7), 2, 40);
    let state = emptyLearner();
    const right = new Map<string, number>();
    const firstT3 = run.served.findIndex((v) => v.item.band === 'T3');
    expect(firstT3).toBeGreaterThan(0);
    expect(firstT3 + 1).toBeLessThanOrEqual(70);
    for (const v of run.served.slice(0, firstT3)) {
      if ((T2_BRIDGE as readonly string[]).includes(v.item.target)) {
        expect(satisfied(levelNode('T2'), state.progress, state.estimates, b, v.at)).toBe(true);
        expect(v.item.band).toBe('T2');
        expect(b.passages.get(v.item.passageId)!.words).toBeGreaterThanOrEqual(60);
        expect(b.passages.get(v.item.passageId)!.words).toBeLessThanOrEqual(120);
        if (v.correct) right.set(v.item.target, (right.get(v.item.target) ?? 0) + 1);
      }
      state = recordAnswer(state, v.item, { correct: v.correct, rapid: false, slow: false, now: v.at, probe: v.probe }, b).state;
    }
    expect(bridgePractised(state.progress)).toBe(true);
    for (const id of T2_BRIDGE) expect(right.get(id), id).toBeGreaterThanOrEqual(BRIDGE_RIGHT);
  });
});
