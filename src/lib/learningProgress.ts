/**
 * Client-side local learning progress so visitors can explore, track completed
 * lessons, and resume where they left off without needing to create an account.
 */

export interface RecentLessonEntry {
  id: string;
  category: 'qaida' | 'tajweed';
  title: string;
  lessonNumber: number;
  viewedAt: number;
}

export interface LearningProgressState {
  completedIds: string[];
  recentLessons: RecentLessonEntry[];
  lastSurahNumber: number;
}

const STORAGE_KEY = 'ayatpath_learning_progress_v1';

const DEFAULT_PROGRESS: LearningProgressState = {
  completedIds: [],
  recentLessons: [],
  lastSurahNumber: 1,
};

export function loadLearningProgress(): LearningProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((v): v is string => typeof v === 'string')
        : [],
      recentLessons: Array.isArray(parsed.recentLessons)
        ? parsed.recentLessons.slice(0, 8)
        : [],
      lastSurahNumber:
        typeof parsed.lastSurahNumber === 'number' &&
        parsed.lastSurahNumber >= 1 &&
        parsed.lastSurahNumber <= 114
          ? parsed.lastSurahNumber
          : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveLearningProgress(state: LearningProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

export function markLessonViewed(
  current: LearningProgressState,
  entry: Omit<RecentLessonEntry, 'viewedAt'>
): LearningProgressState {
  const withoutExisting = current.recentLessons.filter((item) => item.id !== entry.id);
  const next: LearningProgressState = {
    ...current,
    recentLessons: [{ ...entry, viewedAt: Date.now() }, ...withoutExisting].slice(0, 6),
  };
  saveLearningProgress(next);
  return next;
}

export function toggleLessonCompleted(
  current: LearningProgressState,
  lessonId: string
): LearningProgressState {
  const exists = current.completedIds.includes(lessonId);
  const next: LearningProgressState = {
    ...current,
    completedIds: exists
      ? current.completedIds.filter((id) => id !== lessonId)
      : [...current.completedIds, lessonId],
  };
  saveLearningProgress(next);
  return next;
}

export function updateLastSurah(
  current: LearningProgressState,
  surahNumber: number
): LearningProgressState {
  const next: LearningProgressState = {
    ...current,
    lastSurahNumber: surahNumber,
  };
  saveLearningProgress(next);
  return next;
}
