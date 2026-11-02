import type { Item } from './items';

export const SAT_SECONDS = 32 * 60;
export const SAT_QUESTIONS = 27;

/** 71 seconds at 120 words; add/subtract reading at 300 words/minute, bounded 45–180s. */
export function itemTimeLimit(item: Item): number | undefined {
  if (!/^strategy\.on-the-clock@T[67]$/.test(item.target)) return undefined;
  const words = item.question.sentences.reduce((n, s) => n + s.text.split(/\s+/).filter(Boolean).length, 0);
  return Math.round(Math.max(45, Math.min(180, SAT_SECONDS / SAT_QUESTIONS + (words - 120) / 5)));
}

export function clockText(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
