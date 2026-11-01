// Local progress for the single learner profile. Browser storage is fine here:
// this is an example app that runs on localhost, not a shared service.
import { LESSONS } from '../content/generator';

export interface LessonProgress {
  attempts: number;
  passed: boolean;
  xpPaid: boolean;
  bestAccuracy: number;
}

export interface Progress {
  learnerName: string;
  totalXp: number;
  lessons: Record<string, LessonProgress>;
}

// v2: the lesson ladder was rebuilt (18 lessons), so v1 ids mean different lessons.
const KEY = 'reading-bridge:progress:v2';

export function emptyProgress(): Progress {
  return { learnerName: 'Reader', totalXp: 0, lessons: {} };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const saved: Progress = { ...emptyProgress(), ...JSON.parse(raw) };
    // Forget lessons that no longer exist.
    const known = new Set(LESSONS.map((l) => l.id));
    return { ...saved, lessons: Object.fromEntries(Object.entries(saved.lessons).filter(([id]) => known.has(id))) };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage blocked: progress lasts for this tab only.
  }
}

export function lessonProgress(p: Progress, id: string): LessonProgress {
  return p.lessons[id] ?? { attempts: 0, passed: false, xpPaid: false, bestAccuracy: 0 };
}

/** A lesson opens once the one before it is passed. */
export function isUnlocked(p: Progress, id: string): boolean {
  const i = LESSONS.findIndex((l) => l.id === id);
  return i <= 0 || lessonProgress(p, LESSONS[i - 1].id).passed;
}

export function recordRun(
  p: Progress,
  id: string,
  result: { passed: boolean; accuracy: number; xp: number },
): Progress {
  const prev = lessonProgress(p, id);
  return {
    ...p,
    totalXp: p.totalXp + result.xp,
    lessons: {
      ...p.lessons,
      [id]: {
        attempts: prev.attempts + 1,
        passed: prev.passed || result.passed,
        xpPaid: prev.xpPaid || result.xp > 0,
        bestAccuracy: Math.max(prev.bestAccuracy, result.accuracy),
      },
    },
  };
}

/** The lesson she should be doing now: the first one not yet passed. Undefined once all are passed. */
export function currentLesson(p: Progress) {
  return LESSONS.find((l) => !lessonProgress(p, l.id).passed);
}
