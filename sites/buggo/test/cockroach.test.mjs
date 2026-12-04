import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Countdown,ScoreBook,levelForXp} from '../public/framework/core.js';
import {RoachGame,ROACH_CONFIG,replayRoach,validRoachPoint} from '../public/cockroach/engine.js';

test('shared score stages, commits and deduplicates only valid events',()=>{
 const score=new ScoreBook();assert.equal(score.stage('bite',25),true);
 assert.equal(score.stage('bite',25),false);assert.equal(score.points,0);
 assert.equal(score.confirm('bite',2),50);assert.equal(score.confirm('bite',2),0);
 assert.equal(score.award('food',10),10);assert.equal(score.award('food',10),0);
 assert.equal(score.points,60);assert.throws(()=>score.award('bad',Infinity),RangeError);
 assert.equal(new Countdown(120,1/30).remaining(3600),0);
 assert.equal(levelForXp(60,[0,20,60]),3);
});

test('roach food commits once, advances level and cannot spawn in obstacles',()=>{
 const game=new RoachGame(10);game.state='playing';
 assert.ok(game.food.every(food=>validRoachPoint(food,.7)));
 game.food=[];game.spawnFood(5);const food=game.food[0];Object.assign(food,{x:game.player.x,z:game.player.z});
 game.step();assert.equal(game.score,50);assert.equal(game.level,2);assert.equal(game.collected,1);
 game.step();assert.equal(game.score,50);assert.equal(game.collected,1);
});

test('roach pause freezes timer and hazard, restart starts a clean round',()=>{
 const game=new RoachGame(2);game.state='playing';game.hazard();game.step();
 const tick=game.tick,age=game.hazards[0].age;game.state='paused';for(let i=0;i<90;i++)game.step();
 assert.equal(game.tick,tick);assert.equal(game.hazards[0].age,age);
 const fresh=new RoachGame(2);assert.equal(fresh.life,3);assert.equal(fresh.score,0);assert.equal(fresh.level,1);
});

test('slipper telegraph resolves once with a near dodge or a hit',()=>{
 const safe=new RoachGame(3);safe.state='playing';safe.food=[];safe.hazards=[{x:0,z:0,id:99,age:ROACH_CONFIG.hazardWarning-.02,resolved:false,kind:'slipper',r:ROACH_CONFIG.hazardRadius}];
 safe.player.x=2.1;safe.player.z=0;safe.step();assert.equal(safe.life,3);assert.equal(safe.score,20);
 safe.step();assert.equal(safe.score,20);
 const hit=new RoachGame(3);hit.state='playing';hit.food=[];hit.hazards=[{x:0,z:0,id:99,age:ROACH_CONFIG.hazardWarning-.02,resolved:false,kind:'slipper',r:ROACH_CONFIG.hazardRadius}];
 hit.player.x=0;hit.player.z=0;hit.step();assert.equal(hit.life,2);
});

test('roach seeded replay reproduces final score and rejects malformed commands',()=>{
 const game=new RoachGame(44);game.state='playing';
 while(game.state==='playing'){if(game.tick%90===0)game.command({kind:'move',x:Math.sin(game.tick),z:Math.cos(game.tick)});game.step();game.events.length=0;}
 const replay=replayRoach(game.trace,44);assert.equal(replay.score,game.score);assert.equal(replay.level,game.level);
 assert.equal(replayRoach([{tick:0,kind:'move',x:Infinity,z:0}],44),null);
 assert.equal(replayRoach([{tick:3600,kind:'dash'}],44),null);
});
