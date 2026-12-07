import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RoachRunner,RUNNER_CONFIG,replayRoachRunner,validatePattern} from '../public/cockroach/runner-engine.js';

const started=()=>{const game=new RoachRunner(7);game.state='playing';game.obstacles=[];game.food=[];game.nextPattern=Infinity;return game;};

test('runner has no countdown, auto-runs, and changes exactly one lane per command',()=>{
 const game=started();for(let i=0;i<30;i++)game.step();assert.ok(game.distance>7);assert.ok(game.score>0);
 game.command({kind:'lane',direction:1});assert.equal(game.targetLane,2);
 for(let i=0;i<10;i++)game.step();assert.equal(game.lane,2);
 game.state='paused';const distance=game.distance;for(let i=0;i<60;i++)game.step();assert.equal(game.distance,distance);
 game.state='playing';game.level=10;for(let i=0;i<60;i++)game.step();assert.equal(game.state,'playing');assert.ok(game.distance>distance);
});

test('jump and slide clear their own obstacles but do not make slipper harmless',()=>{
 const jump=started();jump.obstacles=[{id:1,lane:1,kind:'gap',distance:1,resolved:false}];
 jump.command({kind:'jump'});for(let i=0;i<5;i++)jump.step();assert.equal(jump.life,3);assert.equal(jump.perfectDodge,1);
 const slide=started();slide.obstacles=[{id:1,lane:1,kind:'beam',distance:1,resolved:false}];
 slide.command({kind:'slide'});for(let i=0;i<5;i++)slide.step();assert.equal(slide.life,3);
 const slipper=started();slipper.obstacles=[{id:1,lane:1,kind:'slipper',distance:1,resolved:false}];
 slipper.command({kind:'jump'});for(let i=0;i<5;i++)slipper.step();assert.equal(slipper.life,2);
});

test('obstacle generator keeps at least one reachable lane and pools old objects',()=>{
 const game=new RoachRunner(3);game.state='playing';
 let previous=1;for(const pattern of game.patterns){
  const hazards=game.obstacles.filter(item=>item.distance===pattern.distance);
  assert.ok(validatePattern({...pattern,spacing:RUNNER_CONFIG.minPatternGap,hazards},previous,game.speed));previous=pattern.safeLane;
 }
 for(let i=0;i<2400&&game.state==='playing';i++)game.step();
 assert.ok(game.obstacles.length<20);assert.ok(game.food.length<40);
});

test('third major hit ends once, while old V1 score rules remain independent',()=>{
 const game=started();game.obstacles=[1,2,3].map((id,index)=>({id,lane:1,kind:'box',distance:1+index*18,resolved:false}));
 while(game.state==='playing'&&game.distance<60)game.step();
 assert.equal(game.state,'over');assert.equal(game.life,0);
 assert.equal(game.events.filter(event=>event.type==='hit').length,3);
 const distance=game.distance,score=game.score;game.step();assert.equal(game.distance,distance);assert.equal(game.score,score);
});

test('seeded runner replay verifies a completed round and rejects malformed controls',()=>{
 const game=new RoachRunner(13);game.state='playing';
 while(game.state==='playing'&&game.tick<9000)game.step();
 assert.equal(game.state,'over');const replay=replayRoachRunner(game.trace,13);
 assert.equal(replay.score,game.score);assert.equal(replay.level,game.level);assert.equal(replay.caught,game.collected);
 assert.equal(replayRoachRunner([{tick:0,kind:'lane',direction:3}],13),null);
 assert.equal(replayRoachRunner([{tick:216000,kind:'jump'}],13),null);
});
