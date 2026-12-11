import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {Colony,ANT_RULES,CONFIG,NEST_CONFIG,route,distance,validPoint} from '../public/ants/engine.js';
import {Colony as Previous,CONFIG as BEFORE,replayAnt as replayV2} from '../public/ants/engine-v2.js';
import {NEST_CONFIG as OLD} from '../public/ants/nest-config-v2.js';import {replayEarlyExit} from '../early-exit-replay.mjs';
test('hard ant changes only hazard pacing while retaining tutorial, economy and skills',()=>{
 assert.equal(ANT_RULES,'ant-colony-v3');assert.deepEqual(CONFIG,BEFORE);assert.deepEqual(NEST_CONFIG.phases.map(p=>p.interval),[12,5,3]);
 for(const k of ['learnSeconds','safeRadius','warningSeconds','attackSeconds','hazardLifetime','respawnImmunity','deliveryImmunity','introFood'])assert.deepEqual(NEST_CONFIG[k],OLD[k]);
 const g=new Colony(7);g.state='playing';while(g.time<12){assert.equal(g.hazard(),false);g.step();}assert.equal(g.enemies.length,0);
});
test('two simultaneous hazards and freeze/invasion calls never exceed cap or block return paths',()=>{
 let maximum=0;
 for(let seed=1;seed<=64;seed++){
 const g=new Colony(seed);g.state='playing';g.tick=2700;g.food=[];
 for(let trial=0;trial<12;trial++){
  const leader=g.ants[0];let p={x:(trial%5-2)*3,z:Math.floor(trial/5)*3-6};if(!validPoint(p,.8))p={x:0,z:0};Object.assign(leader,p);g.enemies=[];
  for(let i=0;i<6;i++){g.hazard();assert.ok(g.enemies.length<=2);assert.ok(g.enemies.every(e=>distance(e,g.nest)>=NEST_CONFIG.safeRadius+e.r+.5));if(g.enemies.length)assert.ok(route(leader,g.nest,g.threats).length);maximum=Math.max(maximum,g.enemies.length);}
  g.effects[3]=2;const ages=g.enemies.map(e=>e.age);g.hazard();g.step();assert.ok(g.enemies.length<=2);assert.deepEqual(g.enemies.map(e=>e.age),ages);
 }
 }
 assert.equal(maximum,2);
});
test('full120-second hard rounds generate more warnings without damaging safe nest',()=>{
 const counts=[];for(const Engine of [Previous,Colony]){const g=new Engine(91);g.state='playing';while(g.state==='playing')g.step();counts.push(g.events.filter(e=>e.type==='warning').length);assert.equal(g.life,3);assert.equal(g.time,120);assert.equal(g.score,15);}
 assert.ok(counts[1]>counts[0]);
});
test('immutable v2 source matches before-hard snapshot and full/partial replay stays valid',async()=>{
 const build=JSON.parse(await readFile(new URL('../reports/ant-nest-upgrade/build.json',import.meta.url)));
 for(const [old,file]of [['engine.js','engine-v2.js'],['nest-config.js','nest-config-v2.js']]){const text=(await readFile(new URL('../public/ants/'+file,import.meta.url),'utf8')).replaceAll("'./nest-config-v2.js'","'./nest-config.js'");assert.equal(createHash('sha256').update(text).digest('hex'),build.sourceHashes['public/ants/'+old]);}
 const g=new Previous(8);g.state='playing';while(g.state==='playing')g.step();assert.equal(replayV2(g.trace,8).score,g.score);assert.equal((await replayEarlyExit('ant-colony-v2',[],8,1200)).seconds,40);assert.equal((await replayEarlyExit(ANT_RULES,[],8,1200)).seconds,40);
});
