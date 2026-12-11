import {test} from 'node:test';import assert from 'node:assert/strict';
import {RoachRunner,RUNNER_CONFIG,ROACH_RUNNER_RULES} from '../public/cockroach/runner-engine.js';
import {RoachRunner as Old,replayRoachRunner as oldReplay} from '../public/cockroach/runner-engine-v3.js';
import {speedAt,distanceAt} from '../public/cockroach/runner-config.js';
import {speedAt as oldSpeed,distanceAt as oldDistance,RUNNER_CONFIG as OLD} from '../public/cockroach/runner-config-v3.js';
import {replayEarlyExit} from '../early-exit-replay.mjs';
test('hard curve preserves tutorial, accelerates post-tutorial 35% sooner and retains cap',()=>{
 assert.equal(ROACH_RUNNER_RULES,'cockroach-runner-v4');assert.deepEqual(RUNNER_CONFIG.tutorial,OLD.tutorial);
 for(let t=0;t<=30;t+=.1)assert.equal(speedAt(t),oldSpeed(t));
 for(let t=30;t<=300;t+=.5)assert.ok(Math.abs(speedAt(30+(t-30)*.65)-oldSpeed(t))<1e-9);
 assert.equal(speedAt(205.5),17.6);assert.equal(speedAt(600),OLD.maxSpeed);assert.equal(RUNNER_CONFIG.life,OLD.life);assert.equal(RUNNER_CONFIG.reactionSeconds,OLD.reactionSeconds);
});
test('hard generator contracts cadence 20%, increases combinations and retains safe reaction margin',()=>{
 let nowCount=0,oldCount=0,combo=0,oldCombo=0;
 for(let seed=1;seed<=100;seed++)for(const [Engine,hard] of [[RoachRunner,true],[Old,false]]){
  const g=new Engine(seed);g.obstacles=[];g.food=[];while(g.nextPattern<(hard?distanceAt(180):oldDistance(180))){
   g.obstacles=[];g.makePattern();const p=g.patterns.at(-1);if(hard){nowCount++;combo+=g.obstacles.length===2;const time=p.distance;assert.ok(p.spacing>=RUNNER_CONFIG.minPatternGap);assert.ok(p.spacing/17.6>=1.15||time<distanceAt(100));}else{oldCount++;oldCombo+=g.obstacles.length===2;}
  }
 }
 assert.ok(nowCount>oldCount*1.2);assert.ok(combo/nowCount>oldCombo/oldCount);assert.equal(RUNNER_CONFIG.patternGapFactor,.8);
});
test('historical v3 completed and partial replay stays independent of current hard rules',async()=>{
 for(const seed of [1,7,83]){const g=new Old(seed);g.state='playing';while(g.state==='playing')g.step();assert.equal(oldReplay(g.trace,seed).score,g.score);
 const partial=await replayEarlyExit('cockroach-runner-v3',[],seed,900);assert.equal(partial.seconds,30);assert.equal(partial.completed,false);
 const current=await replayEarlyExit(ROACH_RUNNER_RULES,[],seed,900);assert.deepEqual(current,partial);}
});
