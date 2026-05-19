import { EventBus } from '../../scripts/core/EventBus';
import { ClueData, ClueType } from '../../scripts/core/GameTypes';
import { TERRAIN_DECAY, TerrainType } from '../../configs/terrain.config';
import { Vec2 } from '../../utils/Vec2';

let clueIdCounter = 0;
function nextClueId(): string { return `clue_${++clueIdCounter}`; }

// -----------------------------------------------------------
// ClueManager – generates, updates and queries clues
// -----------------------------------------------------------
export class ClueManager {
  private clues: ClueData[] = [];
  private decayMultiplier: number = 1.0;
  private weatherMultiplier: number = 1.0;
  private fakeClueRatio: number = 0;   // 0‑1, portion of extra clues that are fake

  /** Call once at level start */
  configure(opts: {
    clueDecayMultiplier: number;
    weatherMultiplier: number;
    hasFakeClues: boolean;
  }): void {
    this.clues = [];
    this.decayMultiplier = opts.clueDecayMultiplier;
    this.weatherMultiplier = opts.weatherMultiplier;
    this.fakeClueRatio = opts.hasFakeClues ? 0.3 : 0;
    clueIdCounter = 0;
  }

  // ---------------------------------------------------------
  // Generation
  // ---------------------------------------------------------

  /** Generate a chain of footprints from startPos along a path */
  generateFootprints(
    startPos: Vec2,
    waypoints: Vec2[],          // ordered positions the sheep walks through
    terrain: (x: number, y: number) => TerrainType,
  ): void {
    const allPoints = [startPos, ...waypoints];
    for (let i = 0; i < allPoints.length; i++) {
      const pos = allPoints[i];
      const next = allPoints[Math.min(i + 1, allPoints.length - 1)];
      const dir = next.sub(pos).normalize();
      this.addClue({
        type: 'footprint',
        position: pos,
        direction: dir,
        terrain: terrain(pos.x, pos.y),
        isFake: false,
      });
    }
  }

  /** Spawn a random extra clue along the path */
  spawnClue(
    position: Vec2,
    direction: Vec2,
    terrainType: TerrainType,
  ): void {
    const types: ClueType[] = ['footprint', 'wool', 'dung'];
    const type = types[Math.floor(Math.random() * types.length)];
    const isFake = Math.random() < this.fakeClueRatio;
    this.addClue({ type, position, direction, terrain: terrainType, isFake });
  }

  private addClue(data: Omit<ClueData, 'id' | 'freshness'>): void {
    const clue: ClueData = {
      id: nextClueId(),
      freshness: 100,
      ...data,
    };
    this.clues.push(clue);
    EventBus.getInstance().emit('clue-discovered', { clue });
  }

  // ---------------------------------------------------------
  // Update (call every frame)
  // ---------------------------------------------------------
  update(dtSeconds: number): void {
    const expired: string[] = [];
    for (const clue of this.clues) {
      const decayPerSec = (TERRAIN_DECAY[clue.terrain] ?? 1.5)
        * this.decayMultiplier
        * this.weatherMultiplier;
      clue.freshness = Math.max(0, clue.freshness - decayPerSec * dtSeconds);
      if (clue.freshness <= 0) {
        expired.push(clue.id);
        EventBus.getInstance().emit('clue-expired', { clueId: clue.id });
      }
    }
    this.clues = this.clues.filter(c => c.freshness > 0);
  }

  // ---------------------------------------------------------
  // Queries
  // ---------------------------------------------------------

  /** Get all valid (fresh > 0) clues */
  getActiveClues(): readonly ClueData[] { return this.clues; }

  /** Get clues within radius of a position (only real clues shown to player) */
  getCluesNear(pos: Vec2, radius: number): ClueData[] {
    return this.clues.filter(
      c => c.freshness > 0 && c.position.distanceTo(pos) <= radius,
    );
  }

  /** Total number of active real (non-fake) clues */
  getRealClueCount(): number {
    return this.clues.filter(c => !c.isFake && c.freshness > 0).length;
  }

  /** Check if any active real clues remain */
  hasActiveRealClues(): boolean {
    return this.clues.some(c => !c.isFake && c.freshness > 0);
  }

  /** Get the closest real clue to a position */
  getClosestRealClue(pos: Vec2): ClueData | null {
    let best: ClueData | null = null;
    let bestDist = Infinity;
    for (const c of this.clues) {
      if (c.isFake || c.freshness <= 0) continue;
      const d = c.position.distanceTo(pos);
      if (d < bestDist) { bestDist = d; best = c; }
    }
    return best;
  }
}
