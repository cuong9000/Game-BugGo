import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Colony,CONFIG,route,validPoint,replayAnt} from '../public/ants/engine.js';
test('ants deliver only at nest, grow through ten levels and finish exactly once',()=>{
 const g=new Colony(22);g.state='playing';g.food=[];g.spawn(0);const f=g.food[0];Object.assign(f,{x:0,z:9,status:'carry',team:[0]});g.ants[0].job=f.id;
 assert.equal(g.score,0);g.step();assert.equal(g.delivered,1);assert.equal(g.score,5);
 for(let i=0;i<10;i++){g.spawn(8);g.deliver(g.food.at(-1));}assert.equal(g.level,10);assert.equal(g.ants.length,30);
 g.tick=3599;g.step();assert.equal(g.state,'over');assert.equal(g.time,120);const score=g.score;g.finish();g.step();assert.equal(g.score,score);
});
test('ants pause freezes simulation and skill timers, restart clears state',()=>{
 const g=new Colony(5);g.level=6;g.state='playing';g.skill(0);g.step();const t=g.cooldowns[0];g.state='paused';for(let i=0;i<100;i++)g.step();assert.equal(g.tick,1);assert.equal(g.cooldowns[0],t);
 const fresh=new Colony(5);assert.equal(fresh.ants.length,1);assert.equal(fresh.life,3);assert.equal(fresh.score,0);assert.equal(fresh.effects[0],0);
});
test('ants route and seeded food avoid obstacles; rain lasts five simulation seconds',()=>{
 const g=new Colony(9);assert.ok(g.food.every(f=>validPoint(f,.8)));const path=route({x:-8,z:-2},{x:0,z:-2});assert.ok(path.length);assert.ok(path.every(p=>validPoint(p,.65)));
 g.state='playing';g.nextRain=0;g.step();assert.ok(g.rain>4.9);for(let i=0;i<150;i++)g.step();assert.equal(g.rain,0);
});
test('ants emit a brief, throttled bump when they collide with obstacles',()=>{
 const g=new Colony(9);g.state='playing';g.food=[];const a=g.ants[0];Object.assign(a,{x:-4,z:-3.86,vx:0,vz:0});g.command({kind:'move',x:0,z:1});g.step();
 assert.equal(g.events.filter(e=>e.type==='bump').length,1);assert.equal(a.z,-3.86);assert.ok(a.bump>0);
 for(let i=0;i<9;i++){g.events=[];g.step();}assert.equal(g.events.filter(e=>e.type==='bump').length,0);
 let bumped=false;for(let i=0;i<5;i++){g.events=[];g.step();bumped ||= g.events.some(e=>e.type==='bump');}assert.ok(bumped);
 const edge=new Colony(3);edge.state='playing';edge.food=[];Object.assign(edge.ants[0],{x:11.5,z:0});edge.command({kind:'move',x:1,z:0});let edgeBumped=false;for(let i=0;i<8;i++){edge.events=[];edge.step();edgeBumped ||= edge.events.some(e=>e.type==='bump');}assert.equal(edgeBumped,false);
});
test('ant server replay rejects malformed commands and reproduces a complete hunt',()=>{
 const g=new Colony(72);g.state='playing';while(g.state==='playing'){if(g.tick%120===0)g.command({kind:'target',x:Math.sin(g.tick)*7,z:Math.cos(g.tick)*7});g.step();g.events=[];}
 const result=replayAnt(g.trace,72);assert.equal(result.score,g.score);assert.equal(result.seconds,g.time);
 assert.equal(replayAnt([{tick:0,kind:'target',x:NaN,z:0}],72),null);assert.equal(replayAnt([{tick:4000,kind:'skill',index:0}],72),null);
});
test('heavy food requires available helpers and has exclusive reservations',()=>{
 const g=new Colony(4);g.state='playing';g.food=[];g.spawn(8);const f=g.food[0];Object.assign(f,{x:0,z:8});g.ants[0].z=8;g.step();assert.equal(f.status,'ground');
 for(let i=1;i<8;i++){const a=g.ant(i);a.z=8;g.ants.push(a);}g.step();assert.equal(f.team.length,8);assert.equal(new Set(f.team).size,8);assert.ok(g.ants.every(a=>a.job===f.id));
});
