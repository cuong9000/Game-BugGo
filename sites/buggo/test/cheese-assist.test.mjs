import {test} from 'node:test';import assert from 'node:assert/strict';
import {CombatRacing,RACE_CONFIG,TRACK_LENGTH,replayCombatRacing,CHEESE_RACING_RULES} from '../public/mouse/combat-racing.js';
import {CombatRacing as Old,replayCombatRacing as replayOld} from '../public/mouse/combat-racing-v2.js';
import {replayEarlyExit} from '../early-exit-replay.mjs';
const start=()=>{const g=new CombatRacing(42);g.start();while(g.countdown>0)g.step();return g;};
test('new driving follows bends unaided and completes five laps across64seeds with first-lap Turbo',()=>{
 for(let seed=1;seed<=64;seed++){const g=new CombatRacing(seed);g.start();let energy=0,bump=false;while(g.state==='playing'&&g.tick<6000){g.step();if(g.lap===1)energy=Math.max(energy,g.energy);bump||=g.events.some(e=>e.type==='bump');g.events=[];}assert.equal(g.state,'over');assert.equal(g.lap,5);assert.ok(g.time<65);assert.ok(energy>=10,seed);assert.ok(Math.abs(g.lane)<.01);assert.equal(g.nextCheckpoint,31);assert.equal(g.finishDistance,5*TRACK_LENGTH);}
});
test('steering selects correct vehicle-side and release stabilizes without cancelling control',()=>{
 for(const steer of [-1,1]){const g=start();g.ai=[];for(let i=0;i<30;i++)g.step();g.command({kind:'drive',throttle:0,steer,drift:false});for(let i=0;i<12;i++)g.step();assert.ok(g.lane*steer<0);const lane=g.lane;g.command({kind:'drive',throttle:0,steer:0,drift:false});for(let i=0;i<60;i++)g.step();assert.ok(Math.abs(g.lane-lane)<.5);assert.ok(Math.abs(g.lateralSpeed)<.01);}
});
test('barrier response caps real speed and pushes inward; stuck reset never adds progress/checkpoints',()=>{
 const g=start();g.ai=[];g.lane=3.34;g.speed=11;g.lateralSpeed=3;g.command({kind:'drive',throttle:0,steer:-1,drift:false});g.step();assert.ok(g.lane<3.1);assert.ok(g.speed<=2.8);assert.ok(g.wallTime>0);assert.ok(g.events.some(e=>e.type==='bump'));
 const progress=g.progress,next=g.nextCheckpoint;g.recover();assert.equal(g.progress,progress);assert.equal(g.nextCheckpoint,next);assert.equal(g.lane,0);assert.ok(g.events.some(e=>e.type==='recover'));
 const stuck=start();stuck.ai=[];stuck.speed=0;stuck.config={...stuck.config,acceleration:0};for(let i=0;i<130;i++)stuck.step();assert.ok(stuck.events.some(e=>e.type==='recover'));
});
test('reverse/checkpoint backtracking cannot double-count laps; pause freezes combat',()=>{
 const g=start();while(g.progress<TRACK_LENGTH+3)g.step();assert.equal(g.lap,2);const checkpoint=g.nextCheckpoint;g.command({kind:'drive',throttle:-1,steer:0,drift:false});for(let i=0;i<120;i++)g.step();assert.equal(g.nextCheckpoint,checkpoint);g.state='paused';const snapshot=[g.tick,g.progress,g.energy,g.cat?.age];for(let i=0;i<30;i++)g.step();assert.deepEqual([g.tick,g.progress,g.energy,g.cat?.age],snapshot);
});
test('first-lap item, drift, Turbo and trick all execute using normal commands',()=>{
 const setup=start();assert.equal(setup.itemBoxes.length,18);for(let lap=0;lap<5;lap++)assert.ok(setup.itemBoxes.filter(b=>b.progress>=lap*TRACK_LENGTH&&b.progress<(lap+1)*TRACK_LENGTH).length>=3);
 const g=start();while(!g.item)g.step();g.command({kind:'item'});assert.equal(g.item,null);g.command({kind:'drive',throttle:0,steer:.25,drift:true});for(let i=0;i<22;i++)g.step();g.command({kind:'drive',throttle:0,steer:0,drift:false});g.step();assert.ok(g.driftCount>0);while(g.energy<10&&g.lap===1)g.step();assert.equal(g.energy,10);g.command({kind:'cheeseTurbo'});assert.equal(g.energy,0);assert.ok(g.nitroTime>0);while(g.jump===0&&g.lap===1)g.step();assert.ok(g.jump>0);g.command({kind:'trick'});assert.ok(g.trick);
});
test('cat telegraphs fixed lane1.5s then a lateral dodge avoids damage',()=>{
 const g=start();while(!g.cat)g.step();const lane=g.cat.lane,lost=g.lost;g.command({kind:'drive',throttle:0,steer:lane>=0?1:-1,drift:false});for(let i=0;i<30;i++)g.step();assert.ok(g.cat.age<1.5);assert.equal(g.lost,lost);g.command({kind:'drive',throttle:0,steer:0,drift:false});for(let i=0;i<25;i++)g.step();assert.ok(g.events.some(e=>e.type==='catDodge'));assert.equal(g.catHits,0);
});
test('current and historical replays verify independently including early exit',async()=>{
 const g=start();while(g.state==='playing')g.step();assert.deepEqual(replayCombatRacing(g.trace,42),{score:g.score,level:g.level,caught:g.picked,seconds:g.time});assert.equal((await replayEarlyExit(CHEESE_RACING_RULES,[],42,120)).completed,false);const old=new Old(42);old.start();for(let i=0;i<120;i++)old.step();const result=await replayEarlyExit('cheese-racing-v2',[],42,120);assert.equal(result.seconds,old.time);assert.equal(result.score,old.score);assert.equal(replayCombatRacing([{tick:0,kind:'drive',steer:4,throttle:0,drift:false}],42),null);
});

test('a first-lap Turbo gives a real overtake opportunity without changing rival maximum speed',()=>{
 const g=start();let improved=false,previous=g.rank,used=false;while(g.state==='playing'){if(g.energy===10&&!used){used=true;g.command({kind:'cheeseTurbo'});}g.step();if(used&&g.rank<previous)improved=true;previous=g.rank;}assert.ok(used&&improved);assert.ok(g.ai.every(a=>a.speed<=RACE_CONFIG.maxSpeed+RACE_CONFIG.nitroExtraSpeed+.01));
});
