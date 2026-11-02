import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import generated from '../src/content/topics.json';
import { TOPICS, type TopicId } from '../src/content/topics';
import { bank, type Bank } from '../src/engine/items';
import { emptyLearner } from '../src/engine/learner';
import { nextBlock, type SessionContext } from '../src/engine/scheduler';
import { advance, currentItem, dismissTip, emptyApp, finishSession, onOpen, pick, startSession } from '../src/engine/session';
import { loadState, saveState, STATE_KEY } from '../src/engine/store';
import { countTopicAnswer, emptyTopicRun, prepareTopicRun, TOPIC_QUESTIONS, TOPIC_SESSIONS } from '../src/engine/topics';
import { makeLearner, runDays } from './helpers/sim';

const b = bank();
const now = Date.UTC(2026, 0, 5);
const ctx = (): SessionContext => ({ answered: 0, correct: 0, strands: [], served: new Set() });
const adapter = { completed() {}, timeSpent() {} };

function memory() {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); }, removeItem: (key: string) => { data.delete(key); } };
}

describe('topic content', () => {
  it('explicitly tags every served passage and every source-bank passage with 0–2 known topics', () => {
    const ids = new Set(b.passages.keys());
    const content = new URL('../src/content/', import.meta.url);
    for (const dir of readdirSync(content, { withFileTypes: true }).filter(d => d.isDirectory())) {
      const folder = new URL(`${dir.name}/`, content);
      for (const file of readdirSync(folder).filter(f => f === 'bank.json' || f === 'items.json')) {
        const source = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
        for (const p of source.passages ?? []) ids.add(p.id);
      }
    }
    for (const id of ids) {
      const tags = (generated.passages as Record<string, string[]>)[id];
      expect(Array.isArray(tags), id).toBe(true);
      expect(tags.length, id).toBeLessThanOrEqual(2);
      expect(new Set(tags).size).toBe(tags.length);
      for (const topic of tags) expect(topic in TOPICS, id).toBe(true);
      if (b.passages.has(id)) expect(b.passages.get(id)!.topics).toEqual(tags);
    }
  });

  it('offers 6–8 attested recurring words at each topic’s common bands', () => {
    for (const topic of Object.values(TOPICS)) {
      expect(topic.words.length).toBeGreaterThanOrEqual(6);
      expect(topic.words.length).toBeLessThanOrEqual(8);
      expect(new Set(topic.words).size).toBe(topic.words.length);
      expect(topic.bands).toHaveLength(2);
      for (const word of topic.vocabulary) {
        expect(word.passages).toBeGreaterThanOrEqual(2);
        expect(word.levelPassages).toBeGreaterThanOrEqual(2);
        expect(word.corpusPassages).toBeGreaterThanOrEqual(word.passages);
      }
    }
  });
});

describe('topic runs', () => {
  it('moves after three answered sessions, but resumes and empty sessions do not consume the run', () => {
    let state = prepareTopicRun(emptyLearner(), b, now, 'first');
    const topic = state.topicRun.topic;
    expect(topic).not.toBeNull();
    for (let i = 0; i < 5; i++) state = prepareTopicRun(state, b, now, `empty-${i}`);
    expect(state.topicRun.sessions).toBe(0);
    for (let i = 0; i < TOPIC_SESSIONS; i++) {
      state = prepareTopicRun(state, b, now, `answered-${i}`);
      state = { ...state, topicRun: countTopicAnswer(state.topicRun) };
      expect(prepareTopicRun(state, b, now, `answered-${i}`)).toBe(state);
      expect(state.topicRun.topic).toBe(topic);
    }
    state = prepareTopicRun(state, b, now, 'fourth');
    expect(state.topicRun.topic).not.toBe(topic);
    expect(state.topicRun.recent).toContain(topic);
    expect(state.topicRun.sessions).toBe(0);
  });

  it('moves after 40 first answers even within a single session', () => {
    let state = prepareTopicRun(emptyLearner(), b, now, 'long');
    const topic = state.topicRun.topic;
    for (let i = 0; i < TOPIC_QUESTIONS; i++) state = { ...state, topicRun: countTopicAnswer(state.topicRun) };
    expect(state.topicRun.sessions).toBe(1);
    state = prepareTopicRun(state, b, now, 'long');
    expect(state.topicRun.topic).not.toBe(topic);
    expect(state.topicRun.questions).toBe(0);
  });

  it('chooses the most fresh passages at the current level and excludes originals already read and recent topics', () => {
    const source = b.items.find(i => i.band === 'T0' && i.origin === 'mined')!;
    const ps = ['a', 'b', 'c', 'd'].map((id, i) => ({ ...b.passages.get(source.passageId)!, id, originalId: id, topics: [i < 3 ? 'birds' : 'animals'] as TopicId[] }));
    const items = ps.map(p => ({ ...source, id: p.id, passageId: p.id }));
    const subset: Bank = { ...b, passages: new Map(ps.map(p => [p.id, p])), items, byId: new Map(items.map(i => [i.id, i])), byPassage: new Map(items.map(i => [i.id, [i]])), byTarget: new Map([[source.target, items]]) };
    expect(prepareTopicRun(emptyLearner(), subset, now, 'a').topicRun.topic).toBe('birds');
    expect(prepareTopicRun({ ...emptyLearner(), history: { a: now, b: now, c: now } }, subset, now, 'b').topicRun.topic).toBe('animals');
    expect(prepareTopicRun({ ...emptyLearner(), topicRun: { ...emptyTopicRun(), recent: ['birds'] } }, subset, now, 'c').topicRun.topic).toBe('animals');
    expect(prepareTopicRun({ ...emptyLearner(), history: { a: now, b: now, c: now, d: now } }, subset, now, 'd').topicRun.topic).toBeNull();
  });

  it('persists app counters, counts first submissions only, and rotates through the real session flow', () => {
    let app = startSession(emptyApp(), 25, now, b);
    const topic = app.learner.topicRun.topic;
    app = { ...app, learner: { ...app.learner, topicRun: { ...app.learner.topicRun, questions: TOPIC_QUESTIONS - 1 } } };
    const item = currentItem(app.session, b)!;
    app = pick(dismissTip(app), item.question.answer, 60_000, now + 60_000, b).app;
    expect(app.learner.topicRun.questions).toBe(TOPIC_QUESTIONS);
    expect(pick(app, item.question.answer, 60_000, now + 60_001, b).app.learner.topicRun.questions).toBe(TOPIC_QUESTIONS);
    const storage = memory();
    saveState(app, storage);
    app = loadState(storage, now + 60_001, b);
    expect(app.learner.topicRun.topic).toBe(topic);
    // Finish the current passage before moving topics (at most two companions).
    for (let i = 0; i < 3 && app.learner.topicRun.topic === topic; i++) {
      app = advance(app, now + 60_002 + i, b).app;
      if (app.learner.topicRun.topic !== topic) break;
      app = pick(dismissTip(app), currentItem(app.session, b)!.question.answer, 60_000, now + 60_003 + i, b).app;
    }
    expect(app.learner.topicRun.topic).not.toBe(topic);
    const run = app.learner.topicRun;
    app = onOpen(app, now + 60_010, true, adapter, b).app;
    expect(app.learner.topicRun).toEqual(run);
    app = finishSession(app, now + 60_011, 'early', adapter, b).app;
    expect(app.learner.topicRun).toEqual(run);
  });

  it('gives existing saved learners an empty run without changing their evidence', () => {
    const app = emptyApp();
    const { topicRun: _topicRun, ...learner } = app.learner;
    const storage = memory();
    storage.setItem(STATE_KEY, JSON.stringify({ ...app, learner }));
    const loaded = loadState(storage, now, b);
    expect(loaded.learner.topicRun).toEqual(emptyTopicRun());
    expect(loaded.learner.progress).toEqual(learner.progress);
    expect(loaded.learner.estimates).toEqual(learner.estimates);
    expect(loaded.learner.history).toEqual(learner.history);
  });
});

it('topic preference never changes the winning skill, source tier, tier or mode for the same learner state', () => {
  const states = [emptyLearner(), ...[1.5, 2.5, 4.5, 100].map(level => runDays(makeLearner(level, 101), 3, 20).state)];
  for (const state of states) {
    const baseline = nextBlock({ ...state, topicRun: emptyTopicRun() }, b, ctx(), now + 4 * 86_400_000)!;
    const original = b.byId.get(baseline.items[0].itemId)!;
    for (const topic of Object.keys(TOPICS) as TopicId[]) {
      const block = nextBlock({ ...state, topicRun: { ...emptyTopicRun(), topic } }, b, ctx(), now + 4 * 86_400_000)!;
      const planned = block.items[0];
      const item = b.byId.get(planned.itemId)!;
      expect(item.target).toBe(original.target);
      expect(item.tier).toBe(original.tier);
      if (item.band === 'T0') expect(item.b).toBe(original.b);
      else expect(Math.abs(item.b - original.b)).toBeLessThanOrEqual(0.05 + 1e-9);
      expect(planned.mode).toBe(baseline.items[0].mode);
      expect(planned.source).toBe(baseline.items[0].source);
      expect(planned.probe).toBe(baseline.items[0].probe);
      expect(planned.catchUp).toBe(baseline.items[0].catchUp);
      expect(Math.abs(planned.predicted - baseline.items[0].predicted)).toBeLessThanOrEqual(0.01 + 1e-9);
      if (planned.mode !== 'new') expect(planned.itemId).toBe(baseline.items[0].itemId);
    }
  }
});
