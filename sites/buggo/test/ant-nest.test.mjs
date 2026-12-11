import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Colony,CONFIG,NEST_CONFIG,route,distance,hazardActive,replayAnt,ANT_RULES} from '../public/ants/engine.js';
import {Colony as Legacy,replayAnt as replayLegacy,ANT_RULES as V1} from '../public/ants/engine-v1.js';
import {replayEarlyExit} from '../early-exit-replay.mjs';
const start=seed=>{const g=new Colony(seed);g.state='playing';return g;};
const advance=(g,until,max=3600)=>{let i=0;while(!until()&&g.state==='playing'&&i++<max)g.step();assert.ok(until(),'condition not reached');};

test('first two deliveries are reachable, safe and unlock an actual usable skill across seeds',()=>{
 for(let seed=1;seed<=128;seed++){const g=start(seed);assert.ok(g.food.filter(f=>!f.intro).every(f=>distance(f,g.nest)>NEST_CONFIG.introRadius));for(const type of [2,1]){const f=g.food.find(f=>f.intro&&f.type===type),before=g.delivered;g.command({kind:'target',x:f.x,z:f.z});advance(g,()=>g.carrying?.type===type&&g.carrying.status==='carry',450);g.command({kind:'target',x:0,z:9});advance(g,()=>g.delivered>before,450);}assert.equal(g.life,3);assert.ok(g.level>=2);assert.ok(g.time<12);g.command({kind:'skill',index:0});assert.ok(g.effects[0]>0);assert.ok(g.cooldowns[0]>0);assert.ok(g.tutorialComplete);}
});

test('nest is safe for entire120s; phases change exactly at40/85 and finish once at120',()=>{
 const g=start(123);for(let i=0;i<3600;i++){g.step();if(g.time<40)assert.equal(g.phase,1);if(g.time>=40&&g.time<85)assert.equal(g.phase,2);if(g.time>=85)assert.equal(g.phase,3);assert.equal(g.life,3);assert.ok(g.enemies.every(e=>distance(e,g.nest)>=NEST_CONFIG.safeRadius+e.r));}
 assert.equal(g.time,120);assert.equal(g.state,'over');assert.equal(g.endBonus,15);assert.equal(g.score,15);const score=g.score;g.finish();g.step();assert.equal(g.score,score);
});

test('danger warns before hitting, respawns once, protects home and delivery',()=>{
 const g=start(5);g.food=[];g.tick=600;Object.assign(g.ants[0],{x:0,z:0});g.enemies=[{id:55,x:0,z:0,r:1.4,age:0,kind:0}];for(let i=0;i<40;i++){g.step();assert.equal(g.life,3);}g.step();assert.equal(g.life,2);assert.equal(distance(g.ants[0],g.nest),0);assert.ok(g.invulnerable>2.9);assert.equal(g.events.filter(e=>e.type==='hit').length,1);
 for(let i=0;i<100;i++)g.step();assert.equal(g.life,2);
 const intro=start(1);intro.food=[];Object.assign(intro.ants[0],{x:0,z:0});intro.enemies=[{id:1,x:0,z:0,r:1.4,age:1.4,kind:0}];intro.step();assert.equal(intro.life,3);
 const f={id:999,type:0,x:0,z:9,team:[0],status:'carry'};g.food=[f];g.deliver(f);assert.ok(g.invulnerable>=NEST_CONFIG.deliveryImmunity);
});

test('tap route avoids warned zones, rejects dangerous destinations and replans when warning appears',()=>{
 const h={x:0,z:0,r:1.4,age:0},path=route({x:0,z:3},{x:0,z:-3},[h]);assert.ok(path.length>6);assert.ok(path.every(p=>distance(p,h)>h.r+.5));
 const g=start(2);g.food=[];Object.assign(g.ants[0],{x:0,z:4});g.tick=600;g.command({kind:'target',x:0,z:-3});g.enemies=[{id:1,...h,kind:0}];g.step();g.goalRepath=0;g.step();assert.ok(g.ants[0].path.every(p=>distance(p,h)>h.r+.5));g.command({kind:'target',x:0,z:0});assert.equal(g.goal,null);assert.ok(g.events.some(e=>e.type==='blocked'));
 const escape=route({x:0,z:0},{x:0,z:5},[h]);assert.ok(escape.length,'a player already inside a warning can escape monotonically');
 g.command({kind:'target',x:CONFIG.obstacles[0].x,z:CONFIG.obstacles[0].z});assert.equal(g.goal,null);assert.deepEqual(g.ants[0].path,[]);assert.equal(g.input.x,0);
});

test('small/large cargo retain rewards and heavier loads slow actual leader movement',()=>{
 const measure=type=>{const g=start(1);g.food=[];g.tick=600;Object.assign(g.ants[0],{x:0,z:0});const f={id:999,x:0,z:0,type,status:'carry',team:[0]};g.food=[f];g.ants[0].job=999;g.command({kind:'move',x:1,z:0});for(let i=0;i<10;i++)g.step();return g.ants[0].x;};assert.ok(measure(3)<measure(2));assert.ok(CONFIG.food[3][1]>CONFIG.food[2][1]);
});

test('large cookie can be picked up and delivered with an actually unlocked teammate',()=>{
 const g=start(123);for(const type of [2,1,3]){const f=g.food.find(f=>f.intro&&f.type===type),before=g.delivered,score=g.score;g.command({kind:'target',x:f.x,z:f.z});advance(g,()=>g.carrying?.type===type&&g.carrying.status==='carry',600);if(type===3)assert.equal(g.carrying.team.length,2);g.command({kind:'target',x:0,z:9});advance(g,()=>g.delivered>before,600);assert.ok(g.score>=score+CONFIG.food[type][1]);}assert.equal(g.life,3);
});

test('all seven skills affect state, remain paused and restart clears every skill',()=>{
 const g=start(5);g.level=8;for(let i=0;i<7;i++){g.command({kind:'skill',index:i});assert.ok(g.cooldowns[i]>0);if(i<6)assert.ok(g.effects[i]>0);}assert.equal(g.ants.length,CONFIG.caps[7]);const timers=[...g.effects,...g.cooldowns];g.state='paused';for(let i=0;i<60;i++)g.step();assert.deepEqual([...g.effects,...g.cooldowns],timers);const fresh=start(5);assert.equal(fresh.life,3);assert.equal(fresh.delivered,0);assert.ok(fresh.cooldowns.every(v=>v===0));assert.equal(fresh.ants.length,1);
});

test('new and historical full/partial replays remain deterministic',async()=>{
 for(const [Engine,replay,rules]of[[Legacy,replayLegacy,V1],[Colony,replayAnt,ANT_RULES]]){const g=new Engine(8);g.state='playing';while(g.state==='playing')g.step();const r=replay(g.trace,8);assert.equal(r.score,g.score);assert.equal(r.seconds,g.time);assert.equal(r.caught,g.delivered);assert.equal((await replayEarlyExit(rules,[],8,60)).completed,false);}
});
