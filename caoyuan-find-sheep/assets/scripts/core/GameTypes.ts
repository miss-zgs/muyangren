import { TerrainType } from '../../configs/terrain.config';
import { SheepPersonality, SheepBreed } from '../../configs/sheep.config';
import { Vec2 } from '../../utils/Vec2';

// -----------------------------------------------------------
// Game state machine
// -----------------------------------------------------------
export type GameState =
  | 'loading'
  | 'ready'
  | 'playing'
  | 'tracking'
  | 'found'
  | 'failed';

// -----------------------------------------------------------
// Level configuration (matches levels.json shape)
// -----------------------------------------------------------
export interface LevelConfig {
  level: number;
  goalSheepCount: number;
  timeLimit: number;           // seconds
  terrain: TerrainType[];
  hasFakeClues: boolean;
  hasWolf: boolean;
  weatherType?: 'rain' | 'snow' | 'wind' | 'storm';
  weatherMultiplier: number;
  clueDecayMultiplier: number;
  mapSize: 'small' | 'medium' | 'large';
  hintAvailable: boolean;
}

// -----------------------------------------------------------
// Clue / footprint data
// -----------------------------------------------------------
export type ClueType = 'footprint' | 'wool' | 'dung';

export interface ClueData {
  id: string;
  type: ClueType;
  position: Vec2;
  direction: Vec2;             //羊去向
  freshness: number;           // 0‑100
  isFake: boolean;
  terrain: TerrainType;
}

// -----------------------------------------------------------
// Sheep entity (runtime, inside a level)
// -----------------------------------------------------------
export type SheepState = 'grazing' | 'lost' | 'found' | 'dead';

export interface SheepEntity {
  id: string;
  breed: SheepBreed;
  personality: SheepPersonality;
  position: Vec2;
  state: SheepState;
  fleeInstinct: number;        // 0‑1, higher = harder to catch
  wanderTendency: number;      // copied from personality
  speed: number;               // cells / second when lost
  direction: Vec2;             // current movement direction
  lostTime: number;            // seconds since lost
}

// -----------------------------------------------------------
// Player state (runtime, inside a level)
// -----------------------------------------------------------
export interface PlayerState {
  position: Vec2;
  speed: number;               // base speed, modified by terrain
  stamina: number;             // 0‑100, not critical for MVP
  viewRadius: number;          // how far the player can see clues
}

// -----------------------------------------------------------
// Map size helpers
// -----------------------------------------------------------
export type MapSize = 'small' | 'medium' | 'large';

export const MAP_DIMENSIONS: Record<MapSize, { width: number; height: number }> = {
  small:  { width: 20, height: 20 },
  medium: { width: 30, height: 30 },
  large:  { width: 40, height: 40 },
};

// -----------------------------------------------------------
// Score
// -----------------------------------------------------------
export type StarRating = 0 | 1 | 2 | 3;

// -----------------------------------------------------------
// Level progress (persisted)
// -----------------------------------------------------------
export interface LevelProgress {
  level: number;
  stars: StarRating;
  bestTime: number;            // seconds, Infinity if not completed
  completed: boolean;
  attempts: number;
}

export interface PlayerProgress {
  totalStars: number;
  maxUnlockedLevel: number;
  levels: Record<number, LevelProgress>;
}

// -----------------------------------------------------------
// Event payloads (typed EventBus usage)
// -----------------------------------------------------------
export interface GameEventMap {
  'state-changed':   { from: GameState; to: GameState };
  'clue-discovered': { clue: ClueData };
  'clue-expired':    { clueId: string };
  'sheep-lost':      { sheepId: string; position: Vec2 };
  'sheep-found':     { sheepId: string };
  'time-up':         {};
  'level-complete':  { stars: StarRating; elapsed: number };
}
