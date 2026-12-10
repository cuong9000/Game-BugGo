import test from 'node:test';
import assert from 'node:assert/strict';
import {createSimulationClock} from '../public/spider/simulation-clock.js';
import {SpiderPuzzle} from '../public/spider/engine.js';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/levels.js';
import {replaySolution} from '../public/spider/physics.js';
await loadAllChapters();
test('all fifty puzzles retain exact same tick/input/physics at 10,15,30,60,120 and144 render FPS',()=>{
 for(const spec of SPIDER_LEVELS){const expected=replaySolution(spec).game;
  for(const fps of [10,15,30,60,120,144]){const game=new SpiderPuzzle(spec),clock=createSimulationClock();game.start();
   for(let frame=0;frame<fps*21&&game.state==='playing';frame++)clock.advance(game,1/fps,game=>{for(const action of spec.solution.actions)if(action.tick===game.tick)game[action.kind](action.id);});
   for(const key of ['state','tick','trace','result','bodies','ropes','captureOrder'])assert.deepEqual(game[key],expected[key],`level${spec.id}, fps${fps}, ${key}`);
  }
 }
});
test('clock preserves elapsed simulation time through low FPS, pause and reset; long stalls are bounded',()=>{
 const clock=createSimulationClock(),game=new SpiderPuzzle(1);game.start();
 for(let frame=0;frame<10;frame++)clock.advance(game,.1);assert.equal(game.tick,60);assert.equal(game.time,1);
 game.pause();clock.advance(game,5);assert.equal(game.tick,60);game.resume();clock.advance(game,.1);assert.equal(game.tick,66);
 const before=game.tick;assert.equal(clock.advance(game,100),15);assert.equal(game.tick,before+15);
 for(const bad of [NaN,Infinity,-1])assert.equal(clock.advance(game,bad),0);
 clock.reset();game.restart();assert.equal(clock.remainder,0);assert.equal(game.tick,0);assert.equal(game.remaining,20);
});
test('mixed frame rates, terminal boundaries and pause inside beforeStep do not produce extra ticks',()=>{
 const game=new SpiderPuzzle(1),clock=createSimulationClock();game.start();let frames=0;
 while(game.state==='playing'&&frames<2000){clock.advance(game,[1/144,1/30,1/60,.1][frames++%4]);}
 assert.equal(game.tick,1200);assert.equal(game.lossReason,'timeout');assert.equal(game.events.filter(e=>e.type==='lost').length,1);
 assert.equal(clock.advance(game,.1),0);assert.equal(clock.remainder,0);
 game.restart();clock.reset();clock.advance(game,.1,g=>g.pause());assert.equal(game.tick,0);assert.equal(game.state,'paused');
});
