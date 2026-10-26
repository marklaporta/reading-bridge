// A lesson run: one attempt at a lesson, with its own runId and seed.
// About 1 in 5 questions is review from a lesson she already passed.
import { generateLesson, LESSONS } from '../content/generator';
import type { LessonKind, LessonSpec, Question } from '../content/types';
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
// These lessons name the feeling in the text. Once stories stop doing that (from
// feelings-from-actions on), review never draws on them, so an earlier "Jill was
// happy" doesn't contradict the lesson's tip.
const NAMES_FEELING: LessonKind[] = ['stated', 'synonym', 'two', 'said'];

function reviewable(lesson: LessonSpec, earlier: LessonSpec) {
  if (LESSONS.indexOf(earlier) >= LESSONS.indexOf(lesson)) return false;
  return NAMES_FEELING.includes(lesson.kind) || !NAMES_FEELING.includes(earlier.kind);
}

/** Split into runs of consecutive questions that share a story. */
function byStory(questions: RunQuestion[]): RunQuestion[][] {
  const groups: RunQuestion[][] = [];
  let last = '';
  for (const q of questions) {
    const story = storyText(q);
    if (story === last) groups[groups.length - 1].push(q);
    else groups.push([q]);
    last = story;
  }
  return groups;
}

export function storyText(q: Question) {
  return q.sentences.map((x) => x.text).join(' ');
}

export function startRun(lesson: LessonSpec, progress: Progress, seed = newSeed()): LessonRun {
  const fresh = generateLesson(lesson, seed, lessonProgress(progress, lesson.id).attempts);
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
    // Review replaces fresh questions, so the lesson keeps its length. Questions on
    // the same story stay together; review slots in between stories.
    const groups = byStory(fresh.slice(0, lesson.questionCount - reviewCount));
    questions = shuffle(rng, [...groups, ...review.map((q) => [q])]).flat();
  }
  return {
    runId: crypto.randomUUID(),
    lesson,
    seed,
    questions,
    startedAt: new Date().toISOString(),
  };
}
