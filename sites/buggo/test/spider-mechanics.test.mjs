import test from 'node:test';
import assert from 'node:assert/strict';
import {SpiderSimulation,replaySolution} from '../public/spider/physics.js';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/levels.js';
import {electricPhase} from '../public/spider/mechanics.js';
import {SPIDER_LEVELS as legacyFixtures} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
function base(){const spec=structuredClone(SPIDER_LEVELS[0]);spec.gravity=[0,0];spec.ropes=[];spec.bodies[0].position=[0,3];spec.targets[0].position=[4,1];spec.stars=[[4,6],[4,5],[4,4]];spec.objects=[];spec.solution={actions:[]};return spec;}
function advance(game,ticks){for(let i=0;i<ticks&&game.state==='playing';i++)game.step();}
function portals(extra={}){return [{id:'entry',type:'TeleportPortal',position:[0,3],radius:.3,pair:'exit',cooldownSeconds:.35,...extra},{id:'exit',type:'TeleportPortal',position:[2,3],radius:.3,pair:'entry',cooldownSeconds:.35}];}

test('spike trap and moving patrol bee use real lethal colliders and reset deterministically',()=>{
 for(const object of [{id:'spike',type:'SpikeTrap',position:[0,3],w:.7,h:.3},{id:'bee',type:'PatrolBee',position:[-.7,3],radius:.2,motion:{x:1,speed:2}}]){
  const spec=base();spec.objects=[object];const game=new SpiderSimulation(spec);game.start();advance(game,60);assert.equal(game.lossReason,'hazard');assert.equal(game.events.filter(e=>e.type==='lost').length,1);
  const before=JSON.stringify([game.tick,game.bodies,game.objects,game.events]);game.restart();advance(game,60);assert.equal(JSON.stringify([game.tick,game.bodies,game.objects,game.events]),before);
 }
});

test('electric trap warns before its active collider and freezes its deterministic cycle while paused',()=>{
 const spec=base();spec.objects=[{id:'electric',type:'ElectricTrap',position:[0,3],w:1,h:.4,period:1,warningSeconds:.2,activeSeconds:.2}];
 const game=new SpiderSimulation(spec);game.start();advance(game,35);assert.equal(game.state,'playing');assert.equal(game.objects[0].telegraph,'safe');advance(game,5);assert.equal(game.objects[0].telegraph,'warning');
 const before=JSON.stringify([game.tick,game.objects]);game.pause();for(let i=0;i<80;i++)game.step();assert.equal(JSON.stringify([game.tick,game.objects]),before);game.resume();advance(game,10);assert.equal(game.lossReason,'hazard');
 const warnings=game.events.filter(e=>e.type==='electricWarning'),active=game.events.filter(e=>e.type==='electricActive');assert.equal(warnings.length,1);assert.equal(active.length,1);assert.ok(game.events.indexOf(warnings[0])<game.events.indexOf(active[0]));game.restart();assert.equal(game.objects[0].telegraph,'safe');
 assert.equal(electricPhase(spec.objects[0],.7).telegraph,'warning');assert.equal(electricPhase(spec.objects[0],.9).telegraph,'active');
});

test('switch-activated electric trap begins a fresh safe cycle instead of using an already-active global phase',()=>{
 const spec=base();spec.objects=[{id:'switch',type:'PressureSwitch',position:[4,5],w:.4,h:.2,activates:['electric']},{id:'electric',type:'ElectricTrap',position:[0,3],w:1,h:.4,requires:'switch',period:1,warningSeconds:.2,activeSeconds:.2}];
 const game=new SpiderSimulation(spec);game.start();advance(game,55);assert.equal(game.state,'playing');game.signal('electric','switch');game.step();assert.equal(game.state,'playing');assert.equal(game.objects[1].telegraph,'safe');advance(game,35);assert.equal(game.state,'playing');advance(game,5);assert.equal(game.objects[1].telegraph,'warning');advance(game,10);assert.equal(game.lossReason,'hazard');
});

test('paired portal preserves rotated momentum and never sweeps stars or targets between endpoints',()=>{
 const spec=base();spec.objects=portals({velocityRotation:Math.PI/2});spec.bodies[0].velocity=[1,0];spec.stars[0]=[1,3];spec.targets[0].position=[1,3];
 const game=new SpiderSimulation(spec);game.start();game.step();assert.ok(game.events.some(e=>e.type==='teleport'));assert.ok(Math.abs(game.vx)<1e-10);assert.ok(game.vy>.9);assert.equal(game.stars[0].collected,false);assert.equal(game.captureOrder.length,0);assert.equal(game.state,'playing');assert.equal(game.objects[0].lastTeleportAt,game.objects[1].lastTeleportAt);
});

test('portal pair lock blocks stationary ping-pong even after cooldown and resets cleanly',()=>{
 const spec=base();spec.objects=portals();const game=new SpiderSimulation(spec);game.start();advance(game,100);assert.equal(game.events.filter(e=>e.type==='teleport').length,1);assert.equal(game.x,2);
 game.primary.x=3;game.step();game.primary.x=2;game.step();assert.equal(game.events.filter(e=>e.type==='teleport').length,2);assert.equal(game.x,0);
 game.restart();assert.equal(game.primary.portalLock,undefined);assert.equal(game.objects[0].lastTeleportAt,undefined);game.step();assert.equal(game.events.filter(e=>e.type==='teleport').length,1);
});

test('portal waits for an explicitly released tether or popped bubble, without deleting constraints',()=>{
 const spec=base();spec.objects=portals();spec.ropes=[{id:'hold',body:'fly',anchor:[0,5],length:2,type:'distance'}];const game=new SpiderSimulation(spec);game.start();game.step();assert.equal(game.events.some(e=>e.type==='teleport'),false);assert.equal(game.ropes[0].cut,false);game.cut('hold');game.step();assert.equal(game.events.some(e=>e.type==='teleport'),true);assert.equal(game.cuts,1);
 const bubble=base();bubble.objects=[{id:'bubble',type:'FloatingBubble',position:[0,3],radius:.5,lift:0},...portals()];const trapped=new SpiderSimulation(bubble);trapped.start();trapped.step();assert.equal(trapped.primary.bubble,'bubble');assert.equal(trapped.events.some(e=>e.type==='teleport'),false);trapped.pop('bubble');trapped.step();assert.equal(trapped.events.some(e=>e.type==='teleport'),true);
});

test('portal destination hazard resolves immediately and cannot award a win behind it',()=>{
 const spec=base();spec.objects=[...portals(),{id:'spike',type:'SpikeTrap',position:[2,3],w:.5,h:.5}];spec.targets[0].position=[2,3];const game=new SpiderSimulation(spec);game.start();game.step();assert.equal(game.lossReason,'hazard');assert.equal(game.result,null);assert.equal(game.captureOrder.length,0);
});

test('timed stars appear and expire in simulation time and collected stars never disappear from progress',()=>{
 const spec=base();spec.stars[0]=[0,3];spec.starWindows=[{index:0,from:.1,until:.3},{index:1,from:0,until:.2}];const game=new SpiderSimulation(spec);game.start();advance(game,4);assert.equal(game.stars[0].collected,false);advance(game,4);assert.equal(game.stars[0].collected,true);advance(game,20);assert.equal(game.stars[0].collected,true);assert.equal(game.stars[1].expired,true);assert.equal(game.stars[1].visible,false);assert.ok(game.events.some(e=>e.type==='starAppear'&&e.id===0));assert.ok(game.events.some(e=>e.type==='starExpire'&&e.id===1));game.restart();assert.equal(game.stars[0].visible,false);assert.equal(game.stars[0].collected,false);assert.equal(game.stars[1].expired,false);
});

test('combined free-fall portal and expiring stars produces a real three-star winning replay',()=>{
 const spec=base();spec.gravity=[0,-10.8];spec.bodies[0].position=[0,4.5];spec.ropes=[{id:'release',body:'fly',anchor:[0,6.3],length:1.8,type:'distance'}];spec.objects=[{id:'entry',type:'TeleportPortal',position:[0,3.5],radius:.2,pair:'exit'},{id:'exit',type:'TeleportPortal',position:[2,3.5],radius:.2,pair:'entry'}];spec.targets[0].position=[2,1];spec.stars=[[2,3.2],[2,2.7],[2,2.1]];spec.starWindows=[{index:2,from:0,until:2}];spec.solution={actions:[{kind:'cut',id:'release',tick:0}]};
 const a=replaySolution(spec).game,b=replaySolution(spec).game;assert.equal(a.state,'won');assert.equal(a.result.stars,3);assert.ok(a.events.some(e=>e.type==='teleport'));assert.deepEqual([a.bodies,a.objects,a.stars,a.result,a.trace,a.tick],[b.bodies,b.objects,b.stars,b.result,b.trace,b.tick]);assert.ok(a.time<20);
});

test('existing authored features still physically function and remain exact across all fifty shipped levels',()=>{
 for(const spec of SPIDER_LEVELS){const game=replaySolution(spec).game;assert.equal(game.state,'won');assert.equal(game.result.stars,3);assert.equal(game.tick,spec.solution.durationTicks);}
 for(const [level,feature] of [[11,'bounce'],[23,'wind'],[27,'pulley'],[28,'switch'],[34,'elastic'],[35,'ropeBreak'],[38,'bubble'],[47,'gravity']])assert.ok(replaySolution(legacyFixtures[level-1]).game.events.some(e=>e.type===feature));
 for(const level of [41,43,50])assert.ok(replaySolution(SPIDER_LEVELS[level-1]).game.captureOrder.length>1);
});
