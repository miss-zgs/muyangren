import { LevelConfig } from '../../scripts/core/GameTypes';
import { getDifficultyConfig } from '../../configs/difficulty.config';

const LEVELS_DATA: LevelConfig[] = [
  { level: 1, goalSheepCount: 1, timeLimit: 120, terrain: ['grass'], hasFakeClues: false, hasWolf: false, weatherMultiplier: 1.0, clueDecayMultiplier: 0.5, mapSize: 'small', hintAvailable: true },
  { level: 2, goalSheepCount: 1, timeLimit: 100, terrain: ['grass', 'mud'], hasFakeClues: false, hasWolf: false, weatherMultiplier: 1.0, clueDecayMultiplier: 0.7, mapSize: 'small', hintAvailable: true },
  { level: 3, goalSheepCount: 1, timeLimit: 90, terrain: ['grass', 'sand'], hasFakeClues: true, hasWolf: false, weatherMultiplier: 1.0, clueDecayMultiplier: 0.8, mapSize: 'medium', hintAvailable: true },
  { level: 4, goalSheepCount: 2, timeLimit: 150, terrain: ['grass', 'mud', 'sand'], hasFakeClues: true, hasWolf: false, weatherMultiplier: 1.0, clueDecayMultiplier: 1.0, mapSize: 'medium', hintAvailable: true },
  { level: 5, goalSheepCount: 1, timeLimit: 100, terrain: ['grass', 'rock'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 1.0, clueDecayMultiplier: 1.0, mapSize: 'medium', hintAvailable: true },
  { level: 6, goalSheepCount: 2, timeLimit: 110, terrain: ['grass', 'sand', 'mud'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 1.3, clueDecayMultiplier: 1.1, mapSize: 'medium', hintAvailable: true },
  { level: 7, goalSheepCount: 2, timeLimit: 95, terrain: ['grass', 'rock', 'sand'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 1.5, clueDecayMultiplier: 1.2, mapSize: 'large', hintAvailable: true },
  { level: 8, goalSheepCount: 3, timeLimit: 120, terrain: ['grass', 'mud', 'rock', 'sand'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 1.8, clueDecayMultiplier: 1.3, mapSize: 'large', hintAvailable: false },
  { level: 9, goalSheepCount: 3, timeLimit: 100, terrain: ['grass', 'sand', 'rock'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 2.0, clueDecayMultiplier: 1.4, mapSize: 'large', hintAvailable: false },
  { level: 10, goalSheepCount: 4, timeLimit: 110, terrain: ['grass', 'mud', 'rock', 'sand'], hasFakeClues: true, hasWolf: true, weatherMultiplier: 2.5, clueDecayMultiplier: 1.5, mapSize: 'large', hintAvailable: false },
];

const TOTAL_LEVELS = LEVELS_DATA.length;

export function getLevelCount(): number {
  return TOTAL_LEVELS;
}

/**
 * Get full config for a given level number (1-indexed).
 * Merges hand-crafted config with dynamic difficulty fallback values.
 */
export function loadLevelConfig(levelNumber: number): LevelConfig {
  if (levelNumber < 1 || levelNumber > TOTAL_LEVELS) {
    throw new Error(`Invalid level number: ${levelNumber}. Valid: 1-${TOTAL_LEVELS}`);
  }

  const entry = LEVELS_DATA[levelNumber - 1];
  const diff = getDifficultyConfig(levelNumber, TOTAL_LEVELS);

  return {
    level: entry.level,
    goalSheepCount: entry.goalSheepCount,
    timeLimit: entry.timeLimit ?? diff.timeLimit,
    terrain: entry.terrain,
    hasFakeClues: entry.hasFakeClues,
    hasWolf: entry.hasWolf,
    weatherMultiplier: entry.weatherMultiplier ?? 1.0,
    clueDecayMultiplier: entry.clueDecayMultiplier ?? diff.clueDecayMultiplier,
    mapSize: entry.mapSize ?? diff.mapSize,
    hintAvailable: entry.hintAvailable ?? true,
  };
}
