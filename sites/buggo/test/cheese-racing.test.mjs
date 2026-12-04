import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CheeseRacing,RACE_CONFIG,TRACK_LENGTH,trackPosition,replayCheeseRacing} from '../public/mouse/engine.js';

const drive=game=>game.command({kind:'drive',throttle:1,steer:0,drift:false});

test('race countdown holds cars, then acceleration advances through checkpoints and laps',()=>{
 const game=new CheeseRacing(1);game.start();drive(game);
 for(let i=0;i<89;i++)game.step();assert.equal(game.progress,0);
 for(let i=0;i<130;i++)game.step();assert.ok(game.progress>0);assert.ok(game.speed>0);
 assert.ok(game.nextCheckpoint>1);assert.equal(game.lap,1);
 assert.deepEqual(trackPosition(0,0),{x:RACE_CONFIG.radius,z:0,heading:0});
});

test('cheese stays in cargo until the validated finish and awards one result',()=>{
 const game=new CheeseRacing(2);game.start();drive(game);
 while(game.progress<TRACK_LENGTH/2)game.step();
 assert.ok(game.picked>0);assert.equal(game.deliveredCheese,0);assert.ok(game.pendingCheese>0);
 while(game.state==='playing')game.step();
 assert.equal(game.progress,TRACK_LENGTH*RACE_CONFIG.laps);assert.equal(game.nextCheckpoint,RACE_CONFIG.checkpoints*RACE_CONFIG.laps+1);
 assert.ok(game.deliveredCheese>0);assert.equal(game.pendingCheese,0);assert.equal(game.cargoWeight,0);
 const final=game.score;for(let i=0;i<60;i++)game.step();game.finish();assert.equal(game.score,final);
 assert.ok(game.finishRank>=1&&game.finishRank<=4);assert.ok(game.stars>=1&&game.stars<=3);
});

test('drift requires steering at speed and charges nitro, while off-road recovery is bounded',()=>{
 const game=new CheeseRacing(3);game.start();drive(game);for(let i=0;i<150;i++)game.step();
 game.command({kind:'drive',throttle:1,steer:1,drift:true});for(let i=0;i<40;i++)game.step();
 assert.ok(game.driftTime>0);game.command({kind:'drive',throttle:1,steer:0,drift:false});game.step();
 assert.equal(game.driftCount,1);assert.ok(game.nitro>=RACE_CONFIG.nitroUse);
 game.command({kind:'nitro'});assert.ok(game.nitroTime>0);
 game.lane=RACE_CONFIG.recoveryDistance;game.step();assert.ok(Math.abs(game.lane)<=RACE_CONFIG.roadHalfWidth);
});

test('pause freezes race and server replay rejects forged/incomplete traces',()=>{
 const game=new CheeseRacing(4);game.start();drive(game);for(let i=0;i<160;i++)game.step();
 const at=game.progress,tick=game.tick;game.state='paused';for(let i=0;i<60;i++)game.step();
 assert.equal(game.progress,at);assert.equal(game.tick,tick);
 game.state='playing';while(game.state==='playing')game.step();
 const replay=replayCheeseRacing(game.trace,4);assert.equal(replay.score,game.score);assert.equal(replay.seconds,game.time);
 assert.equal(replayCheeseRacing([],4),null);
 assert.equal(replayCheeseRacing([{tick:0,kind:'drive',throttle:999,steer:0,drift:false}],4),null);
});
