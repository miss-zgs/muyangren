import { SheepEntity, SheepState } from '../../scripts/core/GameTypes';
import { PERSONALITY_EFFECTS, SheepBreed, SheepPersonality } from '../../configs/sheep.config';
import { Vec2 } from '../../utils/Vec2';
import { EventBus } from '../../scripts/core/EventBus';

// -----------------------------------------------------------
// SheepAI – controls a single sheep's lost-movement behavior
// -----------------------------------------------------------
export class SheepAI {
  private entity: SheepEntity;
  private getTerrain: (x: number, y: number) => 'grass' | 'sand' | 'rock' | 'mud' | 'snow';
  private mapWidth: number;
  private mapHeight: number;
  private lostTime: number = 0;
  private turnTimer: number = 0;
  private turnInterval: number = 0;
  private pauseTimer: number = 0;

  constructor(entity: SheepEntity, opts: {
    getTerrain: (x: number, y: number) => 'grass' | 'sand' | 'rock' | 'mud' | 'snow';
    mapWidth: number;
    mapHeight: number;
  }) {
    this.entity = entity;
    this.getTerrain = opts.getTerrain;
    this.mapWidth = opts.mapWidth;
    this.mapHeight = opts.mapHeight;
    this.turnInterval = this.randomTurnInterval();
  }

  // ---------------------------------------------------------
  // State control
  // ---------------------------------------------------------
  markLost(): void {
    this.entity.state = 'lost';
    this.entity.lostTime = 0;
    this.entity.direction = Vec2.random(-1, 1, -1, 1).normalize();
    this.turnTimer = 0;
    this.pauseTimer = 0;
    this.lostTime = 0;
  }

  startLost(initialDirection?: Vec2): void {
    this.entity.state = 'lost';
    this.entity.lostTime = 0;
    this.entity.direction = initialDirection ?? Vec2.random(-1, 1, -1, 1).normalize();
    this.turnTimer = 0;
    this.pauseTimer = 0;
    this.lostTime = 0;
    EventBus.getInstance().emit('sheep-lost', {
      sheepId: this.entity.id,
      position: this.entity.position,
    });
  }

  markFound(): void {
    this.entity.state = 'found';
    EventBus.getInstance().emit('sheep-found', { sheepId: this.entity.id });
  }

  // ---------------------------------------------------------
  // Per-frame update
  // ---------------------------------------------------------
  update(dt: number): void {
    if (this.entity.state !== 'lost') return;

    this.lostTime += dt;
    this.entity.lostTime = this.lostTime;

    // Occasional pause (personality-dependent)
    if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      return;
    }

    // Move
    const speed = this.entity.speed * dt;
    let nextPos = this.entity.position.add(this.entity.direction.scale(speed));

    // Bounce off map edges
    nextPos.x = Math.max(0, Math.min(this.mapWidth - 1, nextPos.x));
    nextPos.y = Math.max(0, Math.min(this.mapHeight - 1, nextPos.y));

    // If blocked or boundary, turn
    if (nextPos.x === this.entity.position.x && nextPos.y === this.entity.position.y) {
      this.turn();
      return;
    }

    this.entity.position = nextPos;

    // Periodic direction change
    this.turnTimer += dt;
    if (this.turnTimer >= this.turnInterval) {
      this.turnTimer = 0;
      this.turnInterval = this.randomTurnInterval();
      this.turn();
    }

    // Personality-based pause (timid sheep stop more often)
    const effects = PERSONALITY_EFFECTS[this.entity.personality];
    if (Math.random() < 0.02 * effects.wanderTendency) {
      this.pauseTimer = 0.5 + Math.random() * 1.0;
    }
  }

  // ---------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------
  private turn(): void {
    const effects = PERSONALITY_EFFECTS[this.entity.personality];
    const wanderStrength = effects.wanderTendency;
    // Mostly keep going, with a random deviation
    const angle = (Math.random() - 0.5) * Math.PI * wanderStrength;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const dir = this.entity.direction;
    this.entity.direction = new Vec2(
      dir.x * cos - dir.y * sin,
      dir.x * sin + dir.y * cos,
    ).normalize();
  }

  private randomTurnInterval(): number {
    const base = 1.5 + Math.random() * 2.0;
    const effects = PERSONALITY_EFFECTS[this.entity.personality];
    return base / (1 + effects.wanderTendency);
  }

  getEntity(): SheepEntity { return this.entity; }
  getLostTime(): number { return this.lostTime; }
}
