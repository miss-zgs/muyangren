import {
  loadProgress,
  updateLevelProgress,
  PlayerProgress,
  LevelProgress,
} from '../core/ScoreSystem';
import { getLevelCount } from '../level/LevelLoader';
import { StarRating } from '../core/GameTypes';

// -----------------------------------------------------------
// LevelSelectUI – renders the level grid (Cocos Creator node)
// -----------------------------------------------------------

/** Data needed to render one level cell */
export interface LevelCellData {
  level: number;
  stars: StarRating;
  bestTime: number;
  unlocked: boolean;
  attempts: number;
}

// -----------------------------------------------------------
// Build cell data for all levels
// -----------------------------------------------------------
export function buildLevelCells(): LevelCellData[] {
  const progress = loadProgress();
  const total = getLevelCount();
  const cells: LevelCellData[] = [];

  for (let i = 1; i <= total; i++) {
    const lp = progress.levels[i];
    cells.push({
      level: i,
      stars: lp?.stars ?? 0,
      bestTime: lp?.bestTime ?? Infinity,
      unlocked: i <= progress.maxUnlockedLevel,
      attempts: lp?.attempts ?? 0,
    });
  }
  return cells;
}

// -----------------------------------------------------------
// Handle a level completion callback from GameManager
// -----------------------------------------------------------
export function onLevelCompleted(
  level: number,
  stars: StarRating,
  elapsed: number,
): LevelCellData[] {
  let progress = loadProgress();
  progress = updateLevelProgress(progress, level, stars, elapsed);
  return buildLevelCells();
}

// -----------------------------------------------------------
// Format helpers (for display strings)
// -----------------------------------------------------------
export function formatBestTime(seconds: number): string {
  if (!isFinite(seconds)) return '--:--';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatStars(stars: StarRating): string {
  return '★'.repeat(stars) + '☆'.repeat(3 - stars);
}
