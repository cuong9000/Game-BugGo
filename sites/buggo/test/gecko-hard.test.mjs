import {test} from 'node:test';import assert from 'node:assert/strict';
import {HARD_LEVELS} from '../public/gameplay/hard-config.js';import {LEVELS,PROGRESSION_RULES} from '../public/gameplay/levels.js';
import {createFlightInsect} from '../public/gameplay/insect-flight.js';import {SHIELD,FLIGHT} from '../public/gameplay/insect-config.js';import {seededRandom,SHOT_TICKS,FIELD,BEE_PENALTY_SECONDS} from '../public/gameplay/round-state.js';
import {createProgression} from '../public/gameplay/progression.js';import {createProgression as historical} from '../public/gameplay/progression-v3.js';import {replayProgression} from '../progression-replay.mjs';import {replayEarlyExit} from '../early-exit-replay.mjs';
import {createInsectRain} from '../public/gameplay/insect-rain.js';
test('hard levels change fly speed/shield/bee odds only from approved milestones',()=>{
 assert.equal(PROGRESSION_RULES,'progression-v4');for(let i=0;i<10;i++){const a=HARD_LEVELS[i],b=LEVELS[i];assert.deepEqual(a.speed,b.speed.map(n=>n*(i<2?1:i<5?1.2:1.35)));assert.equal(a.bee,b.bee>0?b.bee+.05:0);assert.deepEqual(a.shieldOdds,SHIELD.odds[i].map(n=>i<2?n:n+.10));for(const key of ['score','seconds','interval','limit','size','rare','pattern'])assert.deepEqual(a[key],b[key]);}
 assert.equal(BEE_PENALTY_SECONDS,5);assert.deepEqual(FIELD,{width:375,height:812,mouth:{x:163,y:732}});
});
test('actual fly samples accelerate with unchanged scale/hitbox and minimum exposure; bees keep old speed',()=>{
 for(let level=1;level<=10;level++)for(const kind of ['normal','rare','bee'])for(let seed=1;seed<=128;seed++){
 const a=createFlightInsect(seededRandom(seed),kind,HARD_LEVELS[level-1],level),b=createFlightInsect(seededRandom(seed),kind,LEVELS[level-1],level);
 const factor=kind==='bee'||level<3?1:level<6?1.2:1.35;assert.ok(Math.abs(a.speed-b.speed*factor)<1e-8);assert.equal(a.scale,b.scale);assert.ok(a.flight.duration>=(a.hasShield?FLIGHT.shieldMinimumSeconds[kind]:FLIGHT.minimumSeconds));if(level<3)assert.deepEqual(a,b);
 }
});
test('bonus spawn sequence is identical between hard and previous engine through both events',()=>{
 // Rain deliberately receives original level config in both engines.
 for(const level of [5,9]){const a=[],b=[],ra=createInsectRain(seededRandom(88),a,true),rb=createInsectRain(seededRandom(88),b,true);ra.start(100);rb.start(100);for(let tick=0;tick<760;tick++){ra.step(LEVELS[level-1]);rb.step(LEVELS[level-1]);assert.deepEqual(a,b);} }
});
test('previous modern full replay reaches high levels independently; partial v3/v4 retain same early hunt',async()=>{
 const seed=1986,g=historical(seed),shots=[];while(g.active){if(!g.shot){const t=g.targets.filter(t=>!t.hidden&&t.kind!=='bee'&&t.x>10&&t.x<365).sort((a,b)=>(b.kind==='rare')-(a.kind==='rare'))[0];if(t){const s=g.aim(t.x,t.y);if(s)shots.push([s.tick,s.x,s.y]);}}g.step();}assert.equal(g.level,10);assert.deepEqual(replayProgression({ticks:g.tick,shots},seed,{hardMode:false}),{score:g.score,caught:g.caught,seconds:g.elapsed,level:g.level});
 const a=await replayEarlyExit('progression-v3',{ticks:100,shots:[]},seed,100),b=await replayEarlyExit(PROGRESSION_RULES,{ticks:100,shots:[]},seed,100);assert.deepEqual(a,b);
});
