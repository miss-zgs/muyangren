// Terrain type definitions
export type TerrainType = 'grass' | 'sand' | 'rock' | 'mud' | 'snow';

// Terrain effects on clue decay
export const TERRAIN_DECAY: Record<TerrainType, number> = {
  grass: 1.5,
  sand: 5.0,    // Sand: fast decay
  rock: 4.0,
  mud: 2.0,
  snow: 0.3,    // Snow: clues last longer
};

// Walk speed modifier by terrain
export const TERRAIN_SPEED: Record<TerrainType, number> = {
  grass: 1.0,
  sand: 0.9,
  rock: 0.8,
  mud: 0.7,
  snow: 0.6,
};

export interface TerrainConfig {
  type: TerrainType;
  displayName: string;
  color: string;
  movementCost: number;
  clueDecayRate: number;
  footprintVisibility: number;
}

export const TERRAIN_CONFIG: Record<TerrainType, TerrainConfig> = {
  grass: {
    type: 'grass',
    displayName: '草地',
    color: '#4CAF50',
    movementCost: 1.0,
    clueDecayRate: 1.5,
    footprintVisibility: 0.9,
  },
  sand: {
    type: 'sand',
    displayName: '沙地',
    color: '#E6D5AC',
    movementCost: 1.2,
    clueDecayRate: 5.0,
    footprintVisibility: 0.3,
  },
  rock: {
    type: 'rock',
    displayName: '岩石',
    color: '#9E9E9E',
    movementCost: 1.5,
    clueDecayRate: 4.0,
    footprintVisibility: 0.5,
  },
  mud: {
    type: 'mud',
    displayName: '泥地',
    color: '#795548',
    movementCost: 1.3,
    clueDecayRate: 2.0,
    footprintVisibility: 0.7,
  },
  snow: {
    type: 'snow',
    displayName: '雪地',
    color: '#FFFFFF',
    movementCost: 1.8,
    clueDecayRate: 0.3,
    footprintVisibility: 1.0,
  },
};