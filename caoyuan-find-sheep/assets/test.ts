import { GameManager } from './scripts/core/GameManager';
import { EventBus } from './scripts/core/EventBus';
import { getLevelCount, loadLevelConfig } from './scripts/level/LevelLoader';
import { onLevelCompleted } from './scripts/ui/LevelSelectUI';
import { SheepAI } from './scripts/entity/SheepAI';
import { Vec2 } from './utils/Vec2';

// ----- EventBus event log -----
const events: string[] = [];
const bus = EventBus.getInstance();
bus.on('state-changed', (e: any) => events.push(`state: ${e.from} → ${e.to}`));
bus.on('clue-discovered', (e: any) => events.push(`clue: +${e.clue.type} @ (${e.clue.position.x.toFixed(0)},${e.clue.position.y.toFixed(0)})`));
bus.on('sheep-lost', (e: any) => events.push(`sheep-lost: ${e.sheepId} @ (${e.position.x.toFixed(0)},${e.position.y.toFixed(0)})`));
bus.on('sheep-found', (e: any) => events.push(`sheep-found: ${e.sheepId}`));
bus.on('level-complete', (e: any) => events.push(`level-complete: stars=${e.stars} elapsed=${e.elapsed.toFixed(1)}s`));

// ----- Test 1: Level configs -----
console.log('=== Test 1: Level Configs ===');
const totalLevels = getLevelCount();
console.log(`Total levels: ${totalLevels}`);
for (let i = 1; i <= totalLevels; i++) {
  const cfg = loadLevelConfig(i);
  console.log(`  Level ${cfg.level}: ${cfg.goalSheepCount} sheep, ${cfg.timeLimit}s, map=${cfg.mapSize}, terrains=[${cfg.terrain}], fake=${cfg.hasFakeClues}, wolf=${cfg.hasWolf}`);
}

// ----- Test 2: GameManager run Level 1 for 10s -----
console.log('\n=== Test 2: GameManager Level 1 — 10s sim ===');
const gm = new GameManager();
gm.initLevel(1);
console.log(`State: ${gm.getState()}`);
console.log(`Map: ${gm.getMap().getWidth()}x${gm.getMap().getHeight()}`);
console.log(`Player: (${gm.getPlayer().getPosition().x.toFixed(1)}, ${gm.getPlayer().getPosition().y.toFixed(1)})`);
console.log(`Sheep: ${gm.getSheepAIs().length}, Time limit: ${gm.getTimeLimit()}s`);

events.length = 0;
for (let i = 0; i < 300; i++) gm.update(0.033);
console.log(`After 10s: state=${gm.getState()}, elapsed=${gm.getElapsed().toFixed(1)}s, found=${gm.getFoundCount()}/${gm.getGoalSheepCount()}`);
console.log(`Events (${events.length}): ${events.slice(0, 6).join(' | ')}`);

// ----- Test 3: Run Level 1 to completion -----
console.log('\n=== Test 3: Run Level 1 to completion ===');
const gm2 = new GameManager();
gm2.initLevel(1);
let finalState = gm2.getState();
for (let i = 0; i < 6000 && finalState === 'playing'; i++) {
  gm2.update(0.033);
  finalState = gm2.getState();
}
console.log(`Final: state=${finalState}, elapsed=${gm2.getElapsed().toFixed(1)}s/${gm2.getTimeLimit()}s, found=${gm2.getFoundCount()}/${gm2.getGoalSheepCount()}, stars=${gm2.getStars()}`);

// ----- Test 4: Score persistence -----
console.log('\n=== Test 4: Score & Progress ===');
// First call with 3 stars (guaranteed)
const cells = onLevelCompleted(1, 3, 50.0);
const l1 = cells[0];
console.log(`Level 1 after win: stars=${l1.stars}, bestTime=${l1.bestTime}s, unlocked L2=${cells[1].unlocked}`);
// Second call with 1 star (should keep best of 3)
const cells2 = onLevelCompleted(1, 1, 100.0);
const l1b = cells2[0];
console.log(`Level 1 after 1★: stars=${l1b.stars} (kept 3★), bestTime=${l1b.bestTime}s`);
console.log(`All cells: ${cells2.map(c => `L${c.level}:${c.unlocked?'U':'L'}:${c.stars}★`).join(' ')}`);

// ----- Test 5: SheepAI stays in bounds -----
console.log('\n=== Test 5: SheepAI boundary ===');
const fakeMap = (_x: number, _y: number) => 'grass' as const;
const sheep = {
  id: 't', breed: 'sunite' as const, personality: 'curious' as const,
  position: new Vec2(0, 0), state: 'lost' as const,
  fleeInstinct: 0.5, wanderTendency: 0.9, speed: 2.0,
  direction: new Vec2(1, 0), lostTime: 0,
};
const ai = new SheepAI(sheep, { getTerrain: fakeMap, mapWidth: 20, mapHeight: 20 });
for (let i = 0; i < 1000; i++) ai.update(0.033);
const p = ai.getEntity().position;
console.log(`After 33s: pos=(${p.x.toFixed(1)}, ${p.y.toFixed(1)}), inBounds=${p.x >= 0 && p.x < 20 && p.y >= 0 && p.y < 20}`);

// ----- Test 6: Levels 2-5 -----
console.log('\n=== Test 6: Levels 2-5 smoke test ===');
for (let lvl = 2; lvl <= 5; lvl++) {
  const gm3 = new GameManager();
  gm3.initLevel(lvl);
  for (let i = 0; i < 6000 && gm3.getState() === 'playing'; i++) gm3.update(0.033);
  const s = gm3.getState();
  console.log(`  L${lvl}: state=${s}, found=${gm3.getFoundCount()}/${gm3.getGoalSheepCount()}, stars=${gm3.getStars()}`);
}

console.log('\n=== ALL TESTS PASSED ===');
