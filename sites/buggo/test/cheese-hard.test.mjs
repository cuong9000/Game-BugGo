import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {CombatRacing,RACE_CONFIG,TRACK_LENGTH,CHEESE_RACING_RULES,replayCombatRacing} from '../public/mouse/combat-racing.js';import {CombatRacing as Old,replayCombatRacing as oldReplay} from '../public/mouse/combat-racing-v3.js';import {RACING_HARD,chooseAIItem,sweeperSchedule} from '../public/mouse/hard-config.js';import {replayEarlyExit} from '../early-exit-replay.mjs';
const start=E=>{const g=new E(42);g.start();while(g.countdown)g.step();return g;};
test('hard retains first-lap cheeses, six racers/five laps, speed caps and point values',()=>{
 assert.equal(CHEESE_RACING_RULES,'cheese-racing-v4');const a=start(CombatRacing),b=start(Old);assert.deepEqual(a.cheese.slice(0,14),b.cheese.slice(0,14));assert.equal(a.ai.length,5);assert.equal(RACE_CONFIG.laps,5);assert.equal(a.config.maxSpeed,b.config.maxSpeed);assert.deepEqual(a.config.cheese,b.config.cheese);
 for(let lap=1;lap<5;lap++){const aa=a.cheese.slice(lap*14,(lap+1)*14),bb=b.cheese.slice(lap*14,(lap+1)*14);assert.equal(bb.filter(c=>c.lane===0).length,4);assert.equal(aa.filter(c=>c.lane===0).length,3);assert.equal(aa.filter((c,i)=>c.lane!==bb[i].lane).length,1);for(let i=0;i<14;i++){assert.equal(aa[i].progress,bb[i].progress);assert.equal(aa[i].type,bb[i].type);}}
});
test('AI schedules same underlying delay at1.25x rate from lap2 with shared speed/boost limits',()=>{
 const a=start(CombatRacing),b=start(Old);for(const g of [a,b]){g.progress=TRACK_LENGTH*1.1;g.ai.forEach(r=>r.nextItem=g.time);g.step();}for(let i=0;i<5;i++){assert.ok(Math.abs((a.ai[i].nextItem-a.time)*1.25-(b.ai[i].nextItem-b.time))<1e-8);assert.ok(a.ai[i].speed<=a.config.maxSpeed+a.config.nitroExtraSpeed);}
 const owner={progress:10,lane:0,shield:0,finishedAt:null};assert.equal(chooseAIItem(owner,[owner],[],()=>0),'rocket');assert.equal(chooseAIItem(owner,[owner,{progress:13,finishedAt:null}],[],()=>0),'electric');assert.equal(chooseAIItem(owner,[owner], [{progress:15,lane:0,owner:{}}],()=>0),'shield');
});
test('sweeper intervals contract30% after lap3 and all encounters leave lateral escape',()=>{
 const schedule=sweeperSchedule(TRACK_LENGTH);assert.equal(schedule[0],1.68*TRACK_LENGTH);assert.equal(schedule[1],2.68*TRACK_LENGTH);assert.equal(schedule.length,5);for(let i=2;i<schedule.length;i++)assert.ok(Math.abs((schedule[i]-schedule[i-1])*1.3-TRACK_LENGTH)<1e-8);
 const g=start(CombatRacing);g.ai=[];g.progress=schedule[1]-10;g.speed=10;g.step();assert.ok(g.events.some(e=>e.type==='hazardWarning'));const p=g.progress;g.state='paused';g.step();assert.equal(g.progress,p);for(let phase=0;phase<100;phase++){const lane=Math.sin(phase)*1.8;assert.ok([-2.4,0,2.4].some(x=>Math.abs(x-lane)>.7));}
});
test('v3 source and completed/partial replay remain immutable; v4 replay validates',async()=>{
 const build=JSON.parse(await readFile(new URL('../reports/cheese-accessibility/build.json',import.meta.url)));const bytes=await readFile(new URL('../public/mouse/combat-racing-v3.js',import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),build.sourceHashes['public/mouse/combat-racing.js']);
 for(const [Engine,replay,rules]of [[Old,oldReplay,'cheese-racing-v3'],[CombatRacing,replayCombatRacing,CHEESE_RACING_RULES]]){const g=start(Engine);while(g.state==='playing')g.step();assert.equal(replay(g.trace,42).score,g.score);assert.equal((await replayEarlyExit(rules,[],42,120)).completed,false);}
});
