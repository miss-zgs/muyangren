import { TerrainType, TERRAIN_SPEED } from '../../configs/terrain.config';
import { MAP_DIMENSIONS, MapSize } from '../core/GameTypes';
import { Vec2 } from '../../utils/Vec2';

// -----------------------------------------------------------
// Tile-level terrain data
// -----------------------------------------------------------
export interface TerrainTile {
  x: number;
  y: number;
  type: TerrainType;
  walkable: boolean;   // all current terrains are walkable
}

// -----------------------------------------------------------
// Map generator
// -----------------------------------------------------------
export class MapGenerator {
  private width: number;
  private height: number;
  private grid: TerrainTile[][];

  constructor(mapSize: MapSize) {
    const dim = MAP_DIMENSIONS[mapSize];
    this.width = dim.width;
    this.height = dim.height;
    this.grid = [];
  }

  // Generate a map with the given terrain pool
  generate(allowedTerrains: TerrainType[]): void {
    this.grid = [];
    for (let y = 0; y < this.height; y++) {
      const row: TerrainTile[] = [];
      for (let x = 0; x < this.width; x++) {
        const type = allowedTerrains[Math.floor(Math.random() * allowedTerrains.length)];
        row.push({ x, y, type, walkable: true });
      }
      this.grid.push(row);
    }
  }

  getTerrainAt(x: number, y: number): TerrainType {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return 'rock';
    return this.grid[y][x].type;
  }

  isWalkable(x: number, y: number): boolean {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) return false;
    return this.grid[y][x].walkable;
  }

  // Player speed at a given cell (base 1.0 modified by terrain)
  getPlayerSpeedAt(x: number, y: number): number {
    const terrain = this.getTerrainAt(x, y);
    return TERRAIN_SPEED[terrain] ?? 1.0;
  }

  getWidth(): number { return this.width; }
  getHeight(): number { return this.height; }

  // Get a random walkable position (used for spawning sheep/player)
  getRandomWalkablePos(): Vec2 {
    let attempts = 0;
    while (attempts < 200) {
      const x = Math.floor(Math.random() * this.width);
      const y = Math.floor(Math.random() * this.height);
      if (this.isWalkable(x, y)) return new Vec2(x, y);
      attempts++;
    }
    return new Vec2(0, 0);
  }

  // Get grid dimensions as Vec2
  getSize(): Vec2 { return new Vec2(this.width, this.height); }

  // Clone terrain grid (useful for rendering without mutating)
  getGrid(): TerrainTile[][] { return this.grid; }
}
