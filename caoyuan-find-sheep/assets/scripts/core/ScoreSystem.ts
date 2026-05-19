import { StarRating } from './GameTypes';

// -----------------------------------------------------------
// ScoreSystem – calculate star rating for a level
// -----------------------------------------------------------

/**
 * Calculate stars based on elapsed time and goal completion.
 *
 * ★★★  completed in ≤ 50% of time limit
 * ★★   completed in ≤ 80% of time limit
 * ★    completed before time ran out
 * ✗    did not complete / timed out
 */
export function calculateStars(
  elapsed: number,
  timeLimit: number,
  foundCount: number,
  goalCount: number,
): StarRating {
  if (foundCount < goalCount) return 0;
  if (elapsed <= timeLimit * 0.5) return 3;
  if (elapsed <= timeLimit * 0.8) return 2;
  return 1;
}

// -----------------------------------------------------------
// Persistence helpers (localStorage)
// -----------------------------------------------------------
const STORAGE_KEY = 'sheep_finder_progress';

export interface LevelProgress {
  level: number;
  stars: StarRating;
  bestTime: number;
  completed: boolean;
  attempts: number;
}

export interface PlayerProgress {
  totalStars: number;
  maxUnlockedLevel: number;
  levels: Record<number, LevelProgress>;
}

const localStorage = (typeof window !== 'undefined' && window.localStorage) || {
  getItem: (_key: string) => null as string | null,
  setItem: (_key: string, _value: string) => {},
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PlayerProgress;
  } catch { /* ignore */ }
  return { totalStars: 0, maxUnlockedLevel: 1, levels: {} };
}

export function saveProgress(progress: PlayerProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function updateLevelProgress(
  progress: PlayerProgress,
  level: number,
  stars: StarRating,
  elapsed: number,
): PlayerProgress {
  const existing = progress.levels[level];
  const prevStars = existing?.stars ?? 0;
  const bestTime = existing
    ? Math.min(existing.bestTime, elapsed)
    : elapsed;

  progress.levels[level] = {
    level,
    stars: Math.max(prevStars, stars) as StarRating,
    bestTime,
    completed: stars > 0,
    attempts: (existing?.attempts ?? 0) + 1,
  };

  // Recalculate total stars
  progress.totalStars = Object.values(progress.levels).reduce(
    (sum, l) => sum + l.stars, 0,
  );

  // Unlock next level if completed
  if (stars > 0 && level >= progress.maxUnlockedLevel) {
    progress.maxUnlockedLevel = level + 1;
  }

  saveProgress(progress);
  return progress;
}
