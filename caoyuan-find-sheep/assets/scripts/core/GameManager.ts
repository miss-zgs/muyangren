import { EventBus } from './EventBus';
import {
  GameState,
  LevelConfig,
  SheepEntity,
  PlayerState,
  MapSize,
  MAP_DIMENSIONS,
  StarRating,
} from './GameTypes';
import { MapGenerator } from '../map/MapGenerator';
import { ClueManager } from '../tracking/ClueManager';
import { SheepAI } from '../entity/SheepAI';
import { PlayerController } from '../entity/PlayerController';
import { loadLevelConfig } from '../level/LevelLoader';
import { calculateStars } from './ScoreSystem';
import { SheepBreed, SheepPersonality, PERSONALITY_EFFECTS } from '../../configs/sheep.config';
import { TerrainType } from '../../configs/terrain.config';
import { Vec2 } from '../../utils/Vec2';

// -----------------------------------------------------------
// Helpers
// -----------------------------------------------------------
let sheepIdCounter = 0;

const BREEDS: SheepBreed[] = ['sunite', 'wuzhumuqin', 'chahaer'];
const PERSONALITIES: SheepPersonality[] = ['timid', 'aggressive', 'greedy', 'curious', 'stubborn', 'gentle'];
const SHEEP_NAMES = [
  '小白', '小黑', '花花', '胖胖', '毛毛', '团团', '圆圆', '雪球',
  '咩咩', '豆豆', '棉花', '星星', '月月', '阳阳', '风风',
];

// Lost probability per second by elapsed time (0-10s: 0%, 10-30s: 5%, 30-60s: 15%, 60s+: 25%)
const LOST_PROBABILITY = [
  { timeThreshold: 0,  probability: 0.0 },    // 0-10s: never lose
  { timeThreshold: 10, probability: 0.05 },   // 10-30s: 5% per second
  { timeThreshold: 30, probability: 0.15 },   // 30-60s: 15% per second
  { timeThreshold: 60, probability: 0.25 },   // 60s+: 25% per second
];

function randomFrom<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

// -----------------------------------------------------------
// GameManager – state-machine driving a single level
// -----------------------------------------------------------
export class GameManager {
  private state: GameState = 'loading';
  private config!: LevelConfig;
  private map!: MapGenerator;
  private clueManager!: ClueManager;
  private sheepAIs: SheepAI[] = [];
  private player!: PlayerController;

  // Timing
  private elapsed: number = 0;
  private timeLimit: number = 0;
  private foundCount: number = 0;
  private goalSheepCount: number = 0;

  // Spawn positions (set during init)
  private sheepStartPositions: Vec2[] = [];

  // ---------------------------------------------------------
  // Public API
  // ---------------------------------------------------------

  /** Initialise a level from its number (1-indexed) */
  initLevel(levelNumber: number): void {
    this.config = loadLevelConfig(levelNumber);
    this.map = new MapGenerator(this.config.mapSize);
    this.map.generate(this.config.terrain);

    this.clueManager = new ClueManager();
    this.clueManager.configure({
      clueDecayMultiplier: this.config.clueDecayMultiplier,
      weatherMultiplier: this.config.weatherMultiplier,
      hasFakeClues: this.config.hasFakeClues,
    });

    this.elapsed = 0;
    this.timeLimit = this.config.timeLimit;
    this.foundCount = 0;
    this.goalSheepCount = this.config.goalSheepCount;
    this.sheepAIs = [];
    this.sheepStartPositions = [];

    // Spawn sheep at random walkable positions
    const dim = this.map.getSize();
    for (let i = 0; i < this.goalSheepCount; i++) {
      const pos = this.map.getRandomWalkablePos();
      const sheep = this.createSheep(pos);
      this.sheepStartPositions.push(pos.clone());
      this.sheepAIs.push(
        new SheepAI(sheep, {
          getTerrain: (x, y) => this.map.getTerrainAt(x, y),
          mapWidth: dim.x,
          mapHeight: dim.y,
        }),
      );
    }

    // Spawn player at a random position away from sheep
    let playerPos: Vec2;
    do {
      playerPos = this.map.getRandomWalkablePos();
    } while (
      this.sheepStartPositions.some(sp => sp.distanceTo(playerPos) < 5)
    );

    this.player = new PlayerController(
      { position: playerPos, speed: 4.0, stamina: 100, viewRadius: 6 },
      {
        getTerrain: (x, y) => this.map.getTerrainAt(x, y),
        isWalkable: (x, y) => this.map.isWalkable(x, y),
        mapWidth: dim.x,
        mapHeight: dim.y,
      },
    );

    this.setState('playing');
  }

  /** Call each frame */
  update(dt: number): void {
    if (this.state !== 'playing') return;

    this.elapsed += dt;

    // Time up?
    if (this.elapsed >= this.timeLimit) {
      this.setState('failed');
      return;
    }

    // Update player movement
    this.player.update(dt);

    // Update clues (decay)
    this.clueManager.update(dt);

    // Update sheep movement
    for (const ai of this.sheepAIs) {
      const entity = ai.getEntity();

      // If sheep is grazing, check if it should get lost
      if (entity.state === 'grazing') {
        // Probability increases over time
        let lostProb = 0;
        for (const threshold of LOST_PROBABILITY) {
          if (this.elapsed >= threshold.timeThreshold) {
            lostProb = threshold.probability;
          }
        }
        // Random chance to get lost each second
        if (Math.random() < lostProb * dt) {
          ai.markLost();  // New method: transition from grazing to lost
          EventBus.getInstance().emit('sheep-lost', {
            sheepId: entity.id,
            position: entity.position.clone(),
          });
          // Spawn initial clue at sheep position
          this.clueManager.spawnClue(
            entity.position,
            entity.direction,
            this.map.getTerrainAt(Math.round(entity.position.x), Math.round(entity.position.y)),
          );
        }
      }

      // If sheep is lost, update AI and spawn clues
      if (entity.state === 'lost') {
        ai.update(dt);
        // Spawn extra clues along path periodically
        if (Math.random() < 0.15) {
          this.clueManager.spawnClue(
            entity.position,
            entity.direction,
            this.map.getTerrainAt(Math.round(entity.position.x), Math.round(entity.position.y)),
          );
        }
      }
    }

    // Check if player is near any lost sheep
    const playerPos = this.player.getPosition();
    for (const ai of this.sheepAIs) {
      if (ai.getEntity().state !== 'lost') continue;
      const dist = playerPos.distanceTo(ai.getEntity().position);

      // Calculate catch distance based on sheep's personality and fleeInstinct
      // Higher fleeInstinct = harder to catch (smaller catch distance)
      // Higher scareFactor = harder to catch (smaller catch distance)
      const baseCatchDist = 2.0;
      const fleeFactor = 1.0 + ai.getEntity().fleeInstinct * 2.0;
      const personalityEffects = PERSONALITY_EFFECTS[ai.getEntity().personality];
      const scareFactor = personalityEffects.scareFactor;
      const catchDist = baseCatchDist / (fleeFactor * scareFactor);

      if (dist < catchDist) {
        // Player found the sheep - emit event for feedback
        EventBus.getInstance().emit('sheep-found', {
          sheepId: ai.getEntity().id,
          position: ai.getEntity().position.clone(),
        });
        ai.markFound();
        this.foundCount++;
      }
    }

    // All found?
    if (this.foundCount >= this.goalSheepCount) {
      this.setState('found');
    }
  }

  // ---------------------------------------------------------
  // State
  // ---------------------------------------------------------
  getState(): GameState { return this.state; }
  getElapsed(): number { return this.elapsed; }
  getTimeLimit(): number { return this.timeLimit; }
  getFoundCount(): number { return this.foundCount; }
  getGoalSheepCount(): number { return this.goalSheepCount; }

  getStars(): StarRating {
    return calculateStars(this.elapsed, this.timeLimit, this.foundCount, this.goalSheepCount);
  }

  // ---------------------------------------------------------
  // Accessors for rendering / UI
  // ---------------------------------------------------------
  getMap(): MapGenerator { return this.map; }
  getClueManager(): ClueManager { return this.clueManager; }
  getSheepAIs(): readonly SheepAI[] { return this.sheepAIs; }
  getPlayer(): PlayerController { return this.player; }
  getConfig(): LevelConfig { return this.config; }

  // ---------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------
  private setState(next: GameState): void {
    const prev = this.state;
    this.state = next;
    EventBus.getInstance().emit('state-changed', { from: prev, to: next });
    if (next === 'found' || next === 'failed') {
      EventBus.getInstance().emit('level-complete', {
        stars: this.getStars(),
        elapsed: this.elapsed,
      });
    }
  }

  private createSheep(pos: Vec2): SheepEntity {
    const breed = randomFrom(BREEDS);
    const personality = randomFrom(PERSONALITIES);
    const effects = PERSONALITY_EFFECTS[personality];
    return {
      id: `sheep_${++sheepIdCounter}`,
      breed,
      personality,
      position: pos,
      state: 'grazing',  // Start as grazing, not lost
      fleeInstinct: 0.4 + Math.random() * 0.5,
      wanderTendency: effects.wanderTendency,
      speed: 1.2 + Math.random() * 0.8,  // cells / sec
      direction: Vec2.random(-1, 1, -1, 1).normalize(),
      lostTime: 0,
    };
  }
}
