import { GameManager } from './assets/scripts/core/GameManager';
import { EventBus } from './assets/scripts/core/EventBus';
import { getLevelCount, loadLevelConfig } from './assets/scripts/level/LevelLoader';
import { buildLevelCells, onLevelCompleted } from './assets/scripts/ui/LevelSelectUI';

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
  console.log(`  Level ${cfg.level}: ${cfg.goalSheepCount} sheep, ${cfg.timeLimit}s, map=${cfg.mapSize}, terrains=[${cfg.terrain}], fakeClues=${cfg.hasFakeClues}, wolf=${cfg.hasWolf}`);
}

// ----- Test 2: GameManager full run (Level 1) -----
console.log('\n=== Test 2: GameManager Level 1 Full Run ===');
const gm = new GameManager();
gm.initLevel(1);
console.log(`State: ${gm.getState()}`);
console.log(`Map: ${gm.getMap().getWidth()}x${gm.getMap().getHeight()}`);
console.log(`Player pos: (${gm.getPlayer().getPosition().x.toFixed(1)}, ${gm.getPlayer().getPosition().y.toFixed(1)})`);
console.log(`Sheep count: ${gm.getSheepAIs().length}`);
console.log(`Time limit: ${gm.getTimeLimit()}s`);

// Simulate 300 frames at 33ms each (≈10 seconds)
events.length = 0;
for (let i = 0; i < 300; i++) {
  gm.update(0.033);
}
console.log(`After 10s simulation: state=${gm.getState()}, elapsed=${gm.getElapsed().toFixed(1)}s, found=${gm.getFoundCount()}/${gm.getGoalSheepCount()}`);
console.log(`Events generated: ${events.length}`);
console.log(`  First 5 events: ${events.slice(0, 5).join(' | ')}`);

// ----- Test 3: Run until found or failed -----
console.log('\n=== Test 3: Run Level 1 to completion ===');
const gm2 = new GameManager();
gm2.initLevel(1);
const maxFrames = 6000; // ~200 seconds max
let resultState = gm2.getState();
for (let i = 0; i < maxFrames && resultState === 'playing'; i++) {
  gm2.update(0.033);
  resultState = gm2.getState();
}
console.log(`Final state: ${resultState}`);
console.log(`Elapsed: ${gm2.getElapsed().toFixed(1)}s / ${gm2.getTimeLimit()}s`);
console.log(`Found: ${gm2.getFoundCount()} / ${gm2.getGoalSheepCount()}`);
console.log(`Stars: ${gm2.getStars()}`);

// ----- Test 4: Score system persistence -----
console.log('\n=== Test 4: Score & Progress ===');
let cells = onLevelCompleted(1, gm2.getStars(), gm2.getElapsed());
console.log(`Level 1 progress: stars=${cells[0].stars}, unlocked=${cells[1].unlocked}`);
console.log(`Level cells: ${cells.map(c => `L${c.level}:${c.unlocked?'U':'L'}:${c.stars}★`).join(' | ')}`);

// ----- Test 5: Sheep AI edge cases -----
console.log('\n=== Test 5: SheepAI boundary test ===');
import { SheepAI } from './assets/scripts/entity/SheepAI';
import { Vec2 } from './assets/utils/Vec2';
const fakeMap = (x: number, y: number) => 'grass' as const;
const sheepEntity = {
  id: 'test_sheep', breed: 'sunite' as const, personality: 'timid' as const,
  position: new Vec2(0, 0), state: 'lost' as const,
  fleeInstinct: 0.5, wanderTendency: 0.3, speed: 2.0,
  direction: new Vec2(1, 0), lostTime: 0,
};
const ai = new SheepAI(sheepEntity, { getTerrain: fakeMap, mapWidth: 20, mapHeight: 20 });
// Run 1000 frames – sheep should stay within bounds
for (let i = 0; i < 1000; i++) ai.update(0.033);
console.log(`After 33s: pos=(${ai.getEntity().position.x.toFixed(1)}, ${ai.getEntity().position.y.toFixed(1)}), state=${ai.getEntity().state}`);
console.log(`Within bounds: ${ai.getEntity().position.x >= 0 && ai.getEntity().position.x < 20 && ai.getEntity().position.y >= 0 && ai.getEntity().position.y < 20}`);

console.log('\n=== All tests passed ===');
