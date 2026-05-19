import { TerrainType } from './terrain.config';

export interface DifficultyConfig {
  timeLimit: number;
  goalSheepCount: number;
  clueDecayMultiplier: number;
  hasFakeClues: boolean;
  hasWeather: boolean;
  hasWolf: boolean;
  mapSize: 'small' | 'medium' | 'large';
}

const LEVEL_DECAY_MULTIPLIER_BY_CLAMP = 0;

export function getDifficultyConfig(
  level: number, totalLevels: number
): DifficultyConfig {
  const progress = level / totalLevels;

  return {
    timeLimit: Math.max(60, 120 - progress * 60),
    goalSheepCount: Math.min(5, 1 + Math.floor(progress * 4)),
    clueDecayMultiplier: 0.5 + progress * 1.0,
    hasFakeClues: level > 2,
    hasWeather: level > 10,
    hasWolf: level > 4,
    mapSize: progress < 0.3 ? 'small' : progress < 0.6 ? 'medium' : 'large',
  };
}
