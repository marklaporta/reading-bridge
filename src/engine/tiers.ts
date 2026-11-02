import type { Bank, Item } from './items';

export type Tier = 'easy' | 'medium' | 'hard';

/** A compact copy of the stored reviews, joined only to unchanged choices. */
export interface TierReview {
  key: string;
  lures?: { choice: string; obviousWithoutReading: boolean; temptingWithText?: boolean }[];
  guesses?: { key: boolean; confidence: number; basis: string }[];
  obvious?: number;
  guessable?: boolean;
  notes?: string;
}

export function reviewKey(prompt: string, choices: string[], answers: string[]) {
  const s = JSON.stringify([prompt, [...choices].sort(), [...answers].sort()]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/** Store just the matched cue; the full checker notes remain in the source work files. */
export const reviewNoteCue = (notes: string) => notes.match(/half.right|scope|overstat|subtl|qualif|contrast|antecedent|interven|nonrestrictive|independent clause|subordinate/i)?.[0];

const words = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? [];
const LURE: Record<string, number> = {
  close: 2, 'half-right': 2, scope: 1.5, 'too-narrow': 1.5, plausible: 1.2,
  'other-character': 1.2, reported: 1.2, reversed: 1, opposite: 0.5,
};

/** Best-lure closeness dominates; length and b only break ties. See docs/t7-tiers.md. */
export function tierOf(item: Pick<Item, 'band' | 'b' | 'question'>, baseB: number, review?: TierReview): Tier | undefined {
  if (item.band !== 'T7') return undefined;
  const q = item.question;
  const keys = Array.isArray(q.answer) ? q.answer : [q.answer];
  const matching = review?.key === reviewKey(q.prompt, q.choices.map((c) => c.text), keys.map((i) => q.choices[i].text)) ? review : undefined;
  const closeness = q.choices.flatMap((c, i) => {
    if (keys.includes(i)) return [];
    const tokens = new Set(words(c.text));
    const overlap = Math.max(...keys.map((k) => {
      const key = new Set(words(q.choices[k].text));
      return [...tokens].filter((w) => key.has(w)).length / Math.max(1, new Set([...tokens, ...key]).size);
    }));
    let score = Math.max(LURE[c.lure ?? ''] ?? 0.8, overlap >= 0.6 ? 2.2 : overlap >= 0.35 ? 1.4 : 0);
    const verdict = matching?.lures?.find((l) => l.choice === c.text);
    if (verdict) score = verdict.obviousWithoutReading ? 0.5 : verdict.temptingWithText ? Math.max(score, 2.4) : verdict.temptingWithText === false ? Math.min(score, 1) : score;
    return [score];
  });
  let score = Math.max(0, ...closeness);
  if (matching?.obvious === 0) score += 0.2;
  if (matching?.guessable) score -= 0.5;
  const guesses = matching?.guesses ?? [];
  if (guesses.some((g) => g.key && g.basis !== 'guess' && g.confidence >= 0.6)) score -= 0.75;
  else if (guesses.some((g) => !g.key && g.confidence >= 0.5)) score += 0.25;
  // Notes name a distinction that survives a quick surface reading.
  if (reviewNoteCue(matching?.notes ?? '')) score += 0.25;
  const wording = [q.prompt, ...q.choices.map((c) => c.text)].reduce((n, s) => n + words(s).length, 0);
  score += Math.min(0.45, wording / 240);
  score += Math.max(-0.25, Math.min(0.5, (item.b - baseB) * 0.5));
  return score >= 2.8 ? 'hard' : score >= 1.8 ? 'medium' : 'easy';
}

export function tierCounts(bank: Bank) {
  return Object.fromEntries([...bank.byTarget].filter(([id]) => id.endsWith('@T7')).sort(([a], [b]) => a.localeCompare(b)).map(([id, items]) => [id, {
    easy: items.filter((i) => i.tier === 'easy').length,
    medium: items.filter((i) => i.tier === 'medium').length,
    hard: items.filter((i) => i.tier === 'hard').length,
  }]));
}

export const HARD_MIN = 5;
const hardCounts = new WeakMap<Bank, Map<string, number>>();
export function needsHard(bank: Bank, id: string) {
  if (!id.endsWith('@T7')) return false;
  let counts = hardCounts.get(bank);
  if (!counts) {
    counts = new Map([...bank.byTarget].map(([target, items]) => [target, items.filter((i) => i.tier === 'hard').length]));
    hardCounts.set(bank, counts);
  }
  return (counts.get(id) ?? 0) >= HARD_MIN;
}
