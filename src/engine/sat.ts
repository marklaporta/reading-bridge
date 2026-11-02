import { isCorrect, validPick } from '../content/types';
import { bank, type Bank, type Item } from './items';
import type { LearnerState } from './learner';
import { SAT_QUESTIONS, SAT_SECONDS } from './pacing';
import { makeRng, shuffle } from './rng';
import type { AppState } from './session';
import { applyAnswer, hardEvidence } from './srs';

export type SatDomain = 'information' | 'craft' | 'expression' | 'conventions';
export const SAT_MIX: Record<SatDomain, number> = { information: 7, craft: 8, expression: 5, conventions: 7 };
const FIRST_MIX: Record<SatDomain, number> = { information: 3, craft: 4, expression: 3, conventions: 3 };
const SECOND_MIX: Record<SatDomain, number> = { information: 4, craft: 4, expression: 2, conventions: 4 };

export interface SatAnswer {
  itemId: string;
  correct: boolean;
  at: number;
  omitted?: boolean;
}
export interface SatModule {
  seed: number;
  startedAt: number;
  deadline: number;
  itemIds: string[];
  answers: SatAnswer[];
  harderSecondHalf: boolean;
}
export interface SatResult {
  answers: SatAnswer[];
  correct: number;
  total: number;
  passed: boolean;
  at: number;
  seconds: number;
  harderSecondHalf: boolean;
}

/** Only SAT-like tasks; strategy drills and choose-two stay in ordinary practice. */
export function satDomain(item: Item): SatDomain | undefined {
  if (item.band !== 'T7' || item.tier === 'easy' || !item.tier || Array.isArray(item.question.answer)) return undefined;
  const [strand, step] = item.target.split('@')[0].split('.');
  if (strand === 'conventions') return 'conventions';
  if (item.target === 'compare.synthesis@T7' || item.target === 'sentences.transitions@T7') return 'expression';
  if (['words', 'structure', 'pov', 'compare'].includes(strand)) return 'craft';
  if (['details', 'central', 'infer', 'argument', 'visuals'].includes(strand) || step === 'sequence-cause') return 'information';
  return undefined;
}

export function canStartSat(state: LearnerState, b = bank(), allowDeveloped = false) {
  const targets = [...b.byTarget.keys()].filter((id) => id.endsWith('@T7') && b.byTarget.get(id)!.length);
  if (!targets.length) return false;
  // Explicit fixture opt-in; production never opens the final check on developed skills alone.
  const developed = allowDeveloped && !targets.some((id) => state.progress[id]?.status === 'confirmed');
  return targets.every((id) => developed ? state.progress[id]?.status === 'reviewing'
    : state.progress[id]?.status === 'confirmed' && hardEvidence(state.progress[id], b, id));
}

function draw(b: Bank, state: LearnerState, mix: Record<SatDomain, number>, seed: number, used: string[], harder: boolean) {
  const rng = makeRng(seed);
  const picked = [...used];
  const slots = shuffle(rng, Object.entries(mix).flatMap(([domain, count]) => Array<SatDomain>(count).fill(domain as SatDomain)));
  const original = (i: Item) => b.passages.get(i.passageId)?.originalId ?? i.passageId;
  for (const [index, domain] of slots.entries()) {
    const preferred = harder || index % 2 ? 'hard' : 'medium';
    const pool = shuffle(rng, b.items.filter((i) => satDomain(i) === domain && !picked.includes(i.id)));
    const seen = picked.map((id) => b.byId.get(id)!).filter(Boolean);
    const rank = (i: Item) => (state.history[i.id] === undefined ? 0 : 10)
      + (seen.some((s) => original(s) === original(i)) ? 1000 : 0)
      + (i.tier === preferred ? 0 : 100) + seen.filter((s) => s.target === i.target).length;
    pool.sort((a, b) => rank(a) - rank(b));
    if (!pool.length) return undefined;
    picked.push(pool[0].id);
  }
  return picked.slice(used.length);
}

export function drawSatModule(b: Bank, state: LearnerState, seed: number) {
  const first = draw(b, state, FIRST_MIX, seed, [], false);
  const second = first && draw(b, state, SECOND_MIX, seed + 1, first, false);
  return first && second ? [...first, ...second] : undefined;
}

export function startSatModule(app: AppState, now: number, b = bank(), seed = now, allowDeveloped = false): AppState {
  if (app.session || app.satModule || !canStartSat(app.learner, b, allowDeveloped)) return app;
  const itemIds = drawSatModule(b, app.learner, seed);
  if (!itemIds) return app;
  return { ...app, satModule: { seed, startedAt: now, deadline: now + SAT_SECONDS * 1000, itemIds, answers: [], harderSecondHalf: false } };
}

/** Review-only evidence: no model, acquisition counts, placement or remediation changes. */
function review(state: LearnerState, item: Item, correct: boolean, now: number, b: Bank): LearnerState {
  const targetOnly = { ...item, skills: item.skills.filter((s) => s.role === 'target'), encompasses: [] };
  const { progress } = applyAnswer(state.progress, targetOnly, correct, now, state.estimates, b, false, undefined, true);
  return { ...state, progress, history: { ...state.history, [item.id]: now } };
}

export function answerSatModule(app: AppState, choice: number | readonly number[], now: number, b = bank()): AppState {
  const m = app.satModule;
  if (!m) return app;
  if (now >= m.deadline) return finishSatModule(app, now, b);
  const item = b.byId.get(m.itemIds[m.answers.length]);
  if (!item || !validPick(item.question, choice)) return app;
  const correct = isCorrect(item.question, choice);
  const answers = [...m.answers, { itemId: item.id, correct, at: now }];
  const learner = review(app.learner, item, correct, now, b);
  let next: SatModule = { ...m, answers };
  if (answers.length === 13 && answers.filter((a) => a.correct).length >= 11) {
    const first = m.itemIds.slice(0, 13);
    const second = draw(b, app.learner, SECOND_MIX, m.seed + 2, first, true);
    if (second) next = { ...next, itemIds: [...first, ...second], harderSecondHalf: true };
  }
  const result = { ...app, learner, satModule: next };
  return answers.length === SAT_QUESTIONS ? finishSatModule(result, now, b) : result;
}

/** Expiry or an explicit early finish counts every unanswered question as a miss, once. */
export function finishSatModule(app: AppState, now: number, b = bank()): AppState {
  const m = app.satModule;
  if (!m) return app;
  const answers = [...m.answers];
  let learner = app.learner;
  for (const id of m.itemIds.slice(answers.length)) {
    const item = b.byId.get(id);
    if (item) learner = review(learner, item, false, now, b);
    answers.push({ itemId: id, correct: false, at: now, omitted: true });
  }
  const correct = answers.filter((a) => a.correct).length;
  const passed = correct === SAT_QUESTIONS;
  return {
    ...app, learner, satModule: undefined, satReadyAt: passed ? now : undefined,
    satResult: { answers, correct, total: SAT_QUESTIONS, passed, at: now, seconds: Math.min(SAT_SECONDS, Math.max(0, (now - m.startedAt) / 1000)), harderSecondHalf: m.harderSecondHalf },
  };
}

export function expireSatModule(app: AppState, now: number, b = bank()) {
  return app.satModule && now >= app.satModule.deadline ? finishSatModule(app, now, b) : app;
}
