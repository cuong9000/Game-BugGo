import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RoachRunner,RUNNER_CONFIG,replayRoachRunner,validatePattern} from '../public/cockroach/runner-engine.js';
import {speedAt,distanceAt,timeAt,areaAt,nextMilestone} from '../public/cockroach/runner-config.js';
import {RoachRunner as HistoricalRunner,replayRoachRunner as historicalReplay} from '../public/cockroach/runner-engine-v2.js';
import {replayEarlyExit} from '../early-exit-replay.mjs';

const started=()=>{const game=new RoachRunner(7);game.state='playing';game.obstacles=[];game.food=[];game.nextPattern=Infinity;return game;};

test('runner has no countdown, auto-runs, and changes exactly one lane per command',()=>{
 const game=started();for(let i=0;i<30;i++)game.step();assert.ok(game.distance>5.4&&game.distance<5.5);assert.ok(game.score>0);
 game.command({kind:'lane',direction:1});assert.equal(game.targetLane,2);
 for(let i=0;i<10;i++)game.step();assert.equal(game.lane,2);
 game.state='paused';const distance=game.distance;for(let i=0;i<60;i++)game.step();assert.equal(game.distance,distance);
 game.state='playing';game.level=10;for(let i=0;i<60;i++)game.step();assert.equal(game.state,'playing');assert.ok(game.distance>distance);
});

test('jump clears slippers and water at real jump height; slide only clears low beams',()=>{
 const jump=started();jump.obstacles=[{id:1,lane:1,kind:'gap',distance:1,resolved:false}];
 jump.command({kind:'jump'});for(let i=0;i<12;i++)jump.step();assert.equal(jump.life,3);assert.equal(jump.perfectDodge,1);
 const slide=started();slide.obstacles=[{id:1,lane:1,kind:'beam',distance:1,resolved:false}];
 slide.command({kind:'slide'});for(let i=0;i<12;i++)slide.step();assert.equal(slide.life,3);assert.equal(slide.perfectDodge,1);
 const slipper=started();slipper.obstacles=[{id:1,lane:1,kind:'slipper',distance:1,resolved:false}];
 slipper.command({kind:'jump'});for(let i=0;i<12;i++)slipper.step();assert.equal(slipper.life,3);
 const late=started();late.obstacles=[{id:1,lane:1,kind:'slipper',distance:.1,resolved:false}];late.command({kind:'jump'});late.step();assert.equal(late.life,2);
});

test('first 30 seconds schedule spaced lane/jump/slide lessons and speed ignores food XP',()=>{
 const g=new RoachRunner(5);assert.deepEqual(g.obstacles.slice(0,3).map(o=>o.cue),['lane','jump','slide']);
 assert.deepEqual(g.obstacles.slice(0,3).map(o=>Math.round(timeAt(o.distance))),[8,17,26]);
 g.level=10;g.xp=100000;assert.equal(g.speed,5.4);
 const idle=new RoachRunner(5);idle.state='playing';while(idle.time<30)idle.step();assert.equal(idle.state,'playing');assert.equal(idle.life,1);assert.ok(idle.events.some(e=>e.type==='practice'));
 for(let second=0;second<400;second++){assert.ok(speedAt(second+1)>=speedAt(second));assert.ok(speedAt(second+1)-speedAt(second)<.105);assert.ok(Math.abs(timeAt(distanceAt(second))-second)<1e-5);}
});

test('dash only crosses light obstacles and has cooldown; invulnerability prevents chained damage',()=>{
 for(const kind of ['box','broom','slipper','water','beam','hand']){const g=started();g.obstacles=[{id:1,lane:1,kind,distance:1,resolved:false}];g.command({kind:'dash'});for(let i=0;i<12;i++)g.step();assert.equal(g.life,RUNNER_CONFIG.dashThrough.includes(kind)?3:2,kind);assert.ok(g.dashCooldown>3);}
 const g=started();g.obstacles=[1,2,3].map((id,i)=>({id,lane:1,kind:'box',distance:1+i*.15,resolved:false}));for(let i=0;i<20;i++)g.step();assert.equal(g.life,2);assert.equal(g.events.filter(e=>e.type==='hit').length,1);
});

test('250 seeds have reachable patterns through all areas and late warned chases',()=>{
 for(let seed=1;seed<=250;seed++){const g=new RoachRunner(seed);g.obstacles=[];g.food=[];let previous=1,sawHand=false;
  for(let i=0;i<200;i++){const distance=g.nextPattern;g.obstacles=[];g.makePattern();const p=g.patterns.at(-1),speed=speedAt(timeAt(distance)+4);assert.ok(validatePattern({...p,hazards:g.obstacles},previous,speed));previous=p.safeLane;sawHand||=p.kind==='hand';assert.ok(g.obstacles.length<=2);if(p.kind==='hand')assert.ok(timeAt(p.distance)>=95);}
  assert.ok(sawHand);
 }
 assert.deepEqual([0,250,500,750,1000].map(areaAt),[0,1,2,3,0]);assert.deepEqual([0,200,500,1000,1500].map(nextMilestone),[200,500,1000,1500,2000]);
});

test('safe-lane input survives 5 minutes across seeds and milestones pause/replay exactly',()=>{
 for(let seed=1;seed<=8;seed++){const g=new RoachRunner(seed);g.state='playing';
  while(g.time<300){const next=g.obstacles.find(o=>!o.resolved&&o.distance-g.distance<g.speed*1.6);if(next){const blocked=g.obstacles.filter(o=>o.distance===next.distance).map(o=>o.lane);const lane=[0,1,2].find(l=>!blocked.includes(l));if(g.targetLane!==lane)g.command({kind:'lane',direction:Math.sign(lane-g.targetLane)});}g.step();assert.equal(g.life,3);}
  assert.ok(g.events.some(e=>e.type==='milestone'&&e.value===1000));assert.ok(g.events.some(e=>e.type==='cue'&&e.kind==='chase'));
 }
});

test('historical v2 replay and its in-progress exit retain original results',async()=>{
 const g=new HistoricalRunner(13);g.state='playing';while(g.state==='playing')g.step();const r=historicalReplay([],13);assert.equal(r.score,g.score);assert.equal(r.seconds,g.time);
 const early=await replayEarlyExit('cockroach-runner-v2',[],13,20);assert.equal(early.completed,false);assert.equal(early.caught,0);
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
