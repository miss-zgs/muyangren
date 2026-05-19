import { PlayerState } from '../../scripts/core/GameTypes';
import { TERRAIN_SPEED } from '../../configs/terrain.config';
import { TerrainType } from '../../configs/terrain.config';
import { Vec2 } from '../../utils/Vec2';

// -----------------------------------------------------------
// PlayerController – touch/drag movement with terrain speed
// -----------------------------------------------------------
export class PlayerController {
  private state: PlayerState;
  private getTerrain: (x: number, y: number) => TerrainType;
  private isWalkable: (x: number, y: number) => boolean;
  private mapWidth: number;
  private mapHeight: number;

  // Drag state
  private dragStart: Vec2 | null = null;
  private dragCurrent: Vec2 | null = null;

  constructor(state: PlayerState, opts: {
    getTerrain: (x: number, y: number) => TerrainType;
    isWalkable: (x: number, y: number) => boolean;
    mapWidth: number;
    mapHeight: number;
  }) {
    this.state = state;
    this.getTerrain = opts.getTerrain;
    this.isWalkable = opts.isWalkable;
    this.mapWidth = opts.mapWidth;
    this.mapHeight = opts.mapHeight;
  }

  // ---------------------------------------------------------
  // Touch input (call from Cocos touch events)
  // ---------------------------------------------------------
  onTouchStart(screenPos: Vec2): void {
    this.dragStart = screenPos;
    this.dragCurrent = screenPos;
  }

  onTouchMove(screenPos: Vec2): void {
    this.dragCurrent = screenPos;
  }

  onTouchEnd(): void {
    this.dragStart = null;
    this.dragCurrent = null;
  }

  // ---------------------------------------------------------
  // Per-frame update
  // ---------------------------------------------------------
  update(dt: number): void {
    if (!this.dragStart || !this.dragCurrent) return;

    const delta = this.dragCurrent.sub(this.dragStart);
    if (delta.length() < 0.5) return;   // dead zone

    const terrain = this.getTerrain(
      Math.round(this.state.position.x),
      Math.round(this.state.position.y),
    );
    const terrainSpeed = TERRAIN_SPEED[terrain] ?? 1.0;
    const moveSpeed = this.state.speed * terrainSpeed * dt;

    const dir = delta.normalize();
    let nextPos = this.state.position.add(dir.scale(moveSpeed));

    // Clamp to map bounds
    nextPos.x = Math.max(0, Math.min(this.mapWidth - 1, nextPos.x));
    nextPos.y = Math.max(0, Math.min(this.mapHeight - 1, nextPos.y));

    // Check walkability at target cell
    const tx = Math.round(nextPos.x);
    const ty = Math.round(nextPos.y);
    if (this.isWalkable(tx, ty)) {
      this.state.position = nextPos;
    }

    // Update drag start for continuous movement (no reset)
    // dragStart stays the same until touchEnd
  }

  getState(): PlayerState { return this.state; }
  getPosition(): Vec2 { return this.state.position; }

  setPosition(pos: Vec2): void { this.state.position = pos.clone(); }
}