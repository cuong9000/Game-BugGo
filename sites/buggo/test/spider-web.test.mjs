import test from 'node:test';
import assert from 'node:assert/strict';
import {SpiderPuzzle,replaySpider,SPIDER_GAME,SPIDER_RULES} from '../public/spider/engine.js';
import {SPIDER_LEVELS,SPIDER_ROUND_SECONDS,SPIDER_WORLDS,loadAllChapters} from '../public/spider/levels.js';
import {SpiderSimulation,replaySolution,validateLevel} from '../public/spider/physics.js';
import {Group} from '../public/house/vendor.js';
import {createGameplayObjects} from '../public/spider/game-objects.js';
import {SPIDER_LEVELS as legacyFixtures} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();

test('fifty independent authored levels keep five chapters and twenty seconds',()=>{
 assert.equal(SPIDER_LEVELS.length,50);assert.equal(SPIDER_WORLDS.length,5);
 assert.deepEqual(SPIDER_LEVELS.map(level=>level.id),Array.from({length:50},(_,i)=>i+1));
 for(let chapter=1;chapter<=5;chapter++)assert.equal(SPIDER_LEVELS.filter(level=>level.world===chapter).length,10);
 assert.ok(SPIDER_LEVELS.every(level=>level.roundSeconds===20));
 assert.equal(new Set(SPIDER_LEVELS.map(level=>JSON.stringify([level.bodies,level.targets,level.ropes,level.objects]))).size,50);
});
for(const spec of SPIDER_LEVELS)test(`level ${spec.id}: reference inputs solve real physics with three stars`,()=>{
 validateLevel(spec);const{game}=replaySolution(spec);assert.equal(game.state,'won');assert.equal(game.result.stars,3);assert.ok(game.tick<1200);assert.equal(game.tick,spec.solution.durationTicks);
 assert.ok(game.bodies.every(body=>Number.isFinite(body.x)&&Number.isFinite(body.y)));
 for(const key of spec.solution.expectedEvents)assert.ok(game.events.some(event=>event.type+':'+event.id===key),key);
 for(const action of spec.solution.actions)assert.ok(game.trace.some(input=>input.tick===action.tick&&input.kind===action.kind&&input.id===action.id),'unused reference input');
 assert.equal(game.events.filter(event=>event.type==='star').length,3);
});
test('all fifty physical solutions provide all 150 stars',()=>assert.equal(SPIDER_LEVELS.reduce((total,spec)=>total+replaySolution(spec).game.result.stars,0),150));
test('online Spider replay verifies a level result and rejects invalid levels or actions',async()=>{
 const solution=replaySolution(SPIDER_LEVELS[0]).game;
 assert.equal(SPIDER_GAME,'spider-web-master');assert.equal(SPIDER_RULES,'spider-web-master-v3');
 const result=await replaySpider(solution.trace,1);
 assert.deepEqual(result,{score:solution.result.stars,level:1,caught:solution.captureOrder.length,seconds:solution.time,perfect:solution.result.perfect});
 assert.equal(await replaySpider(solution.trace,51),null);
 assert.equal(await replaySpider([...solution.trace,{tick:solution.tick,kind:'cut',id:'unknown'}],1),null);
});
test('one swipe cuts intersected live constraints once and keeps current momentum',()=>{
 const game=new SpiderPuzzle(legacyFixtures[2]);game.start();const velocity=[game.vx,game.vy];assert.deepEqual(game.cutStroke([-3,5.5],[3,5.5]),['a','b']);assert.deepEqual([game.vx,game.vy],velocity);assert.deepEqual(game.cutStroke([-3,5.5],[3,5.5]),[]);assert.equal(game.cuts,2);
});
test('pause freezes bodies, moving objects, constraints, gravity and clock; retry clears the attempt',()=>{
 const game=new SpiderPuzzle(50);game.start();game.cut('a');for(let i=0;i<30;i++)game.step();game.pause();const snapshot=JSON.stringify([game.bodies,game.objects,game.ropes,game.stars,game.tick,game.gravity]);for(let i=0;i<100;i++)game.step();assert.equal(JSON.stringify([game.bodies,game.objects,game.ropes,game.stars,game.tick,game.gravity]),snapshot);game.resume();game.step();assert.equal(game.tick,31);game.restart();assert.equal(game.tick,0);assert.equal(game.remaining,20);assert.equal(game.cuts,0);assert.ok(game.stars.every(star=>!star.collected));assert.ok(game.bodies.every(body=>!body.caught));assert.equal(game.trace.length,0);
});
test('deadline is twenty seconds, with a single terminal event and no further input',()=>{
 const game=new SpiderPuzzle(1);game.start();for(let i=0;i<1200;i++)game.step();assert.equal(game.remaining,0);assert.equal(game.lossReason,'timeout');assert.equal(game.events.filter(event=>event.type==='lost').length,1);assert.equal(game.cut('a'),false);game.step();assert.equal(game.tick,1200);
});
test('baseline mushroom and wind are physical necessities, not decorative animations',()=>{
 for(const level of[11,23]){const spec=structuredClone(legacyFixtures[level-1]);spec.objects=[];const{game}=replaySolution(spec);assert.notEqual(game.state,'won');}
});
test('automatic anchors create cuttable ropes, elastic ropes apply force and fragile ropes break themselves',()=>{
 const auto=replaySolution(legacyFixtures[31]).game;assert.ok(auto.ropes.some(rope=>rope.id==='auto-hook'&&rope.cut));
 const elastic=new SpiderPuzzle(legacyFixtures[33]);elastic.start();elastic.step();assert.ok(elastic.ropes[0].tension>0);assert.ok(elastic.vy>0);
 const fragile=new SpiderPuzzle(legacyFixtures[34]);fragile.start();for(let i=0;i<37;i++)fragile.step();assert.equal(fragile.ropes[0].cut,true);assert.equal(fragile.cuts,0);
});
test('bubble pop releases the captured fly without injecting velocity',()=>{
 const game=new SpiderPuzzle(legacyFixtures[37]);game.start();game.cut('a');for(let i=0;i<60;i++)game.step();assert.equal(game.primary.bubble,'bubble');const velocity=[game.vx,game.vy],bubble=game.objects[0];assert.equal(game.tap([bubble.x,bubble.y]),true);assert.equal(game.primary.bubble,null);assert.deepEqual([game.vx,game.vy],velocity);assert.equal(game.pop('bubble'),false);
});
test('golden fly order is enforced and a wrong order cannot award a result',()=>{
 const game=new SpiderPuzzle(legacyFixtures[42]);game.start();game.cut('b');for(let i=0;i<100&&game.state==='playing';i++)game.step();assert.equal(game.state,'lost');assert.equal(game.lossReason,'order');assert.equal(game.result,null);
});
test('fast bodies cannot tunnel through a thin crystal collider',()=>{
 const spec=structuredClone(SPIDER_LEVELS[0]);spec.bodies[0].position=[0,3.1];spec.bodies[0].velocity=[0,-14];spec.objects=[{id:'crystal',type:'CrystalObstacle',position:[0,2.8],w:1,h:.03}];const game=new SpiderSimulation(spec);game.start();game.cut('a');for(let i=0;i<10&&game.state==='playing';i++)game.step();assert.equal(game.lossReason,'hazard');
});
test('editor rejects nonfinite forces, duplicate ids and broken activation links',()=>{
 let spec=structuredClone(SPIDER_LEVELS[22]);spec.objects[0].force=[Infinity,0];assert.throws(()=>validateLevel(spec));spec=structuredClone(SPIDER_LEVELS[27]);spec.objects[0].activates=['missing'];assert.throws(()=>validateLevel(spec));spec=structuredClone(SPIDER_LEVELS[0]);spec.targets[0].id=spec.bodies[0].id;assert.throws(()=>validateLevel(spec));
});
test('the shared Three.js object pool can reset and render every authored mechanism then dispose',()=>{
 const root=new Group(),objects=createGameplayObjects(root);for(const spec of SPIDER_LEVELS){const game=new SpiderSimulation(spec);objects.reset(game);objects.update(game,0,true);for(const actor of objects.pool.values()){assert.equal(typeof actor.reset,'function');assert.equal(typeof actor.update,'function');assert.equal(typeof actor.dispose,'function');}}
 objects.dispose();assert.equal(root.children.length,0);assert.equal(objects.pool.size,0);
});
