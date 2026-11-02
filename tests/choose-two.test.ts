import { describe, expect, it } from 'vitest';
import { answerIndices, isCorrect, validPick } from '../src/content/types';
import authored from '../src/content/choose-two/items.json';
import mined from '../src/content/mined/bank.json';
import { bank, buildBank, EXCLUDED, guessRate, type RawItem } from '../src/engine/items';
import { expectedSeconds, rapidFloorSeconds, wpmAt, gradeFor } from '../src/engine/expected-time';
import { predict } from '../src/engine/model';
import { advance, currentExpected, emptyApp, pick, startSession, type AppState } from '../src/engine/session';
import { questionXp } from '../src/engine/xp';
// @ts-expect-error: plain JS module shared with the mining scripts
import { choiceProblems, giveawayProblems, lengthProblems } from '../scripts/mine/checks.mjs';

const b = bank();
const pairs = b.items.filter((i) => Array.isArray(i.question.answer));
const item = pairs[0];
const keys = answerIndices(item.question);
const wrong = item.question.choices.flatMap((c, i) => c.lure ? [i] : []);
const now = Date.UTC(2026, 10, 1);

function chooseTwoSession(): AppState {
  const app = startSession(emptyApp(), 15, now, b);
  return { ...app, session: { ...app.session!, tip: undefined, block: {
    passageId: item.passageId, items: [{ itemId: item.id, mode: 'new', predicted: 0.7 }], index: 0, wrongPicks: [], solved: false,
  } } };
}

describe('choose-two content', () => {
  it('loads all 60 reviewed items, ten per band, from credited and screened existing passages', () => {
    expect(authored.items).toHaveLength(60);
    expect(pairs).toHaveLength(authored.items.length);
    for (const band of ['T2', 'T3', 'T4', 'T5', 'T6', 'T7']) expect(pairs.filter((i) => i.band === band)).toHaveLength(10);
    expect(new Set(pairs.map((i) => i.strand))).toEqual(new Set(['details', 'infer', 'characters', 'compare']));
    for (const q of authored.items) {
      const p = mined.passages.find((p) => p.id === q.passageId)!;
      expect(p, q.id).toBeDefined();
      expect(EXCLUDED.has(p.id), q.id).toBe(false);
      const loaded = pairs.find((i) => i.passageId === p.id && i.question.prompt === q.prompt)!;
      expect(loaded, q.id).toBeDefined();
      expect(loaded.target).toBe(q.target);
      expect(loaded.origin).toBe('mined');
      const question = loaded.question;
      expect(question.choices).toHaveLength(4);
      expect(answerIndices(question).map((i) => question.choices[i].text).sort()).toEqual([...q.answers].sort());
      expect(question.evidence.every((id) => question.sentences.some((s) => s.id === id))).toBe(true);
      expect(question.evidence.length).toBeGreaterThan(0);
      expect(q.review.answers).toHaveLength(2);
      expect(q.review.lures).toHaveLength(2);
      expect([...q.review.answers, ...q.review.lures].every((r) => /(?:[ab]-)?s\d+/.test(r))).toBe(true);
      expect(choiceProblems(q), q.id).toEqual([]);
      expect(lengthProblems(p.band, q), q.id).toEqual([]);
      expect(giveawayProblems(question.sentences.map((s) => s.text).join(' '), q), q.id).toEqual([]);
      if (q.target.includes('cite-evidence')) {
        const normalize = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").toLowerCase();
        const passage = normalize(question.sentences.map((s) => s.text).join(' '));
        for (const choice of question.choices) expect(passage, `${q.id}: ${choice.text}`).toContain(normalize(choice.text.slice(1, -1)));
      }
    }
  });

  it('rejects every shape except a single key with three lures or two keys with two lures', () => {
    const q = authored.items[0];
    expect(choiceProblems(q)).toEqual([]);
    for (const invalid of [
      { ...q, answers: [q.answers[0]] }, { ...q, answers: [...q.answers, 'extra'] },
      { ...q, answers: [q.answers[0], q.answers[0]] }, { ...q, answers: [q.answers[0], ''] },
      { ...q, lures: [...q.lures, ['extra', 'plausible']] }, { ...q, answer: 'extra' },
      { ...q, format: 'choose-three' }, { ...q, format: undefined }, { ...q, target: 'details.find-stated@T1' },
      { ...q, lures: [[q.answers[0], 'plausible'], q.lures[1]] },
    ]) expect(choiceProblems(invalid)).not.toEqual([]);
    expect(choiceProblems({ answer: ['a', 'b'], lures: [['c', 'opposite'], ['d', 'opposite']] })).not.toEqual([]);
  });

  it('the bank rejects invalid indices, wrong counts, inconsistent keys, and choose-two below T2', () => {
    const raw: RawItem = { passage: b.passages.get(item.passageId)!, target: item.target, question: item.question };
    expect(buildBank([raw]).items).toHaveLength(1);
    for (const answer of [[keys[0], keys[0]], [keys[0], 4], [keys[0], -1], [keys[0], 1.5], [keys[0]], [0, 1, 2]]) {
      expect(buildBank([{ ...raw, question: { ...raw.question, answer } } as RawItem]).items).toHaveLength(0);
    }
    expect(buildBank([{ ...raw, question: { ...raw.question, answer: wrong as [number, number] } }]).items).toHaveLength(0);
    expect(buildBank([{ ...raw, passage: { ...raw.passage, band: 'T1' } }]).items).toHaveLength(0);
  });
});

describe('choose-two scoring and timing', () => {
  it('only the exact pair is correct, in either order', () => {
    for (let a = 0; a < 4; a++) for (let c = a + 1; c < 4; c++) {
      expect(isCorrect(item.question, [a, c])).toBe(keys.includes(a) && keys.includes(c));
    }
    expect(isCorrect(item.question, [...keys].reverse())).toBe(true);
    for (const choice of [keys[0], [], [keys[0]], [keys[0], keys[0]], [0, 1, 2], [0, 4], [-1, 2], [NaN, 0]]) {
      expect(validPick(item.question, choice)).toBe(false);
      expect(pick(chooseTwoSession(), choice, 60_000, now + 60_000, b).app.session!.answers).toHaveLength(0);
    }
  });

  it('records one right plus one wrong as a miss, with no XP or second-try credit', () => {
    const app = chooseTwoSession();
    const ms = currentExpected(app.session!, b) * 1000;
    const miss = pick(app, [keys[0], wrong[0]], ms, now + ms, b);
    expect(miss.right).toBe(false);
    expect(miss.xp).toBe(0);
    expect(miss.app.session!.answers).toMatchObject([{ correct: false, rapid: false, valid: true }]);
    expect(miss.app.session!.block).toMatchObject({ solved: false, wrongPicks: [wrong[0]], checkedPicks: [keys[0], wrong[0]] });
    expect(questionXp(miss.app.session!.answers[0])).toBe(0);
    const retry = pick(miss.app, keys, ms + 10_000, now + ms + 10_000, b);
    expect(retry.right).toBe(true);
    expect(retry.app.session!.block!.solved).toBe(true);
    expect(retry.xp).toBe(0);
    expect(retry.app.session!.answers).toHaveLength(1);
    expect(retry.app.session!.answers[0].correct).toBe(false);
    expect(retry.app.learner).toBe(miss.app.learner);
    expect(advance(retry.app, now + ms + 20_000, b).app.session?.block?.checkedPicks).toBeUndefined();
  });

  it('awards time-based XP only for a first correct pair and suppresses rapid guesses', () => {
    const app = chooseTwoSession();
    const expected = currentExpected(app.session!, b);
    const right = pick(app, [...keys].reverse(), expected * 1000, now + expected * 1000, b);
    expect(right.app.session!.answers).toMatchObject([{ correct: true, rapid: false, valid: true }]);
    expect(right.xp).toBeCloseTo(expected / 60);
    expect(questionXp(right.app.session!.answers[0])).toBeCloseTo(right.xp);
    expect(pick(right.app, keys, expected * 1000, now + expected * 1000, b).app).toBe(right.app);
    const rushed = pick(app, keys, 500, now + 500, b);
    expect(rushed.xp).toBe(0);
    expect(rushed.app.session!.answers[0].rapid).toBe(true);
    expect(rushed.app.learner.estimates).toEqual(app.learner.estimates);
    const fastMiss = pick(app, wrong, 500, now + 500, b);
    expect(fastMiss.app.session!.answers[0]).toMatchObject({ correct: false, rapid: true });
  });

  it('uses a 1/6 guessing floor in prediction, with additional decision and action time', () => {
    const single = { ...item, question: { ...item.question, answer: keys[0] } };
    expect(guessRate(item)).toBe(1 / 6);
    expect(guessRate(single)).toBe(1 / 4);
    const weak = Object.fromEntries(item.skills.map((s) => [s.node, { theta: -100, variance: 0.1, updatedAt: now }]));
    expect(predict(weak, item, now)).toBeCloseTo(1 / 6);
    expect(predict(weak, single, now)).toBeCloseTo(1 / 4);
    expect(expectedSeconds(item, false)).toBeGreaterThan(expectedSeconds(single, false));
    expect(expectedSeconds(item, true)).toBeGreaterThan(expectedSeconds(single, true));
    // Half the two additional action seconds, plus reading the two-word instruction.
    expect(rapidFloorSeconds(item, true) - rapidFloorSeconds(single, true)).toBeCloseTo(1 + 0.5 * 2 / 400 * 60);
    expect(expectedSeconds(item, false) - expectedSeconds(single, false)).toBeCloseTo(5 + 2 / wpmAt(gradeFor(item.band)) * 60);
  });
});
