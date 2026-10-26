// A lesson run: one attempt at a lesson, with its own runId and seed.
// About 1 in 5 questions is review from a lesson she already passed.
import { generateLesson, LESSONS } from '../content/generator';
import type { LessonSpec, Question } from '../content/types';
import { makeRng, newSeed, pick, shuffle } from './rng';
import { lessonProgress, type Progress } from './progress';

export interface RunQuestion extends Question {
  /** Set when the question is review from an earlier lesson. */
  reviewOf?: string;
}

export interface LessonRun {
  runId: string;
  lesson: LessonSpec;
  seed: number;
  questions: RunQuestion[];
  startedAt: string;
}

const REVIEW_SHARE = 0.2;
/**
 * From this level on, stories stop naming the feeling. Review there only draws on
 * these levels, so an earlier "Jill was happy" never contradicts the lesson's tip.
 */
const INFERENCE_LEVEL = 5;

function reviewable(lesson: LessonSpec, earlier: LessonSpec) {
  if (earlier.level >= lesson.level) return false;
  return lesson.level < INFERENCE_LEVEL || earlier.level >= INFERENCE_LEVEL;
}

export function startRun(lesson: LessonSpec, progress: Progress, seed = newSeed()): LessonRun {
  const fresh = generateLesson(lesson, seed);
  const earlier = LESSONS.filter((l) => reviewable(lesson, l) && lessonProgress(progress, l.id).passed);
  let questions: RunQuestion[] = fresh;
  if (earlier.length > 0) {
    const rng = makeRng(seed + 1);
    const reviewCount = Math.round(lesson.questionCount * REVIEW_SHARE);
    const review: RunQuestion[] = [];
    for (let i = 0; i < reviewCount; i++) {
      const from = pick(rng, earlier);
      const q = generateLesson(from, seed + 100 + i)[0];
      review.push({ ...q, id: `${q.id}-review`, reviewOf: from.id });
    }
    questions = shuffle(rng, [...fresh.slice(0, lesson.questionCount - reviewCount), ...review]);
  }
  return {
    runId: crypto.randomUUID(),
    lesson,
    seed,
    questions,
    startedAt: new Date().toISOString(),
  };
}
