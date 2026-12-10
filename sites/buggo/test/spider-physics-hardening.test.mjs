import test from 'node:test';
import assert from 'node:assert/strict';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/levels.js';
import {SpiderSimulation,replaySolution} from '../public/spider/physics.js';
import {physicsDebugSnapshot,createPhysicsDebug} from '../public/spider/physics-debug.js';
import {Group} from '../public/house/vendor.js';
import {SPIDER_LEVELS as legacyFixtures} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
// Stable physics fixtures are independent of ongoing campaign level design.
const draft=id=>structuredClone(legacyFixtures[id-1]);

test('gravity advances free motion and a cut preserves instantaneous momentum exactly',()=>{
 const game=new SpiderSimulation(draft(4));game.start();game.cut('a');for(let i=0;i<20;i++)game.step();
 const before=[game.vx,game.vy];assert.ok(Math.hypot(...before)>0);assert.equal(game.cut('b'),true);assert.deepEqual([game.vx,game.vy],before);
 const y=game.y,vy=game.vy;game.step();assert.ok(game.y<y||game.vy<vy);assert.ok(Number.isFinite(game.vx)&&Number.isFinite(game.vy));
});

test('multiple rigid ropes keep bodies inside length limits with finite nonnegative tension',()=>{
 for(const id of [3,8,31]){const game=new SpiderSimulation(draft(id));game.start();for(let i=0;i<180&&game.state==='playing';i++){game.step();for(const r of game.ropes.filter(r=>!r.cut)){const b=game.bodies.find(b=>b.id===r.body);assert.ok(Math.hypot(b.x-r.anchor[0],b.y-r.anchor[1])<=r.length+1e-7);assert.ok(Number.isFinite(r.tension)&&r.tension>=0);}}}
});

test('elastic stiffness and radial damping affect force without injecting a velocity on cut',()=>{
 const low=draft(34),high=draft(34);low.ropes[0].stiffness=10;high.ropes[0].stiffness=60;low.bodies[0].velocity=[0,-1];high.bodies[0].velocity=[0,-1];
 const a=new SpiderSimulation(low),b=new SpiderSimulation(high);a.start();b.start();a.step();b.step();assert.ok(b.ropes[0].tension>a.ropes[0].tension);assert.ok(b.vy>a.vy);
 const noDamp=draft(34),damped=draft(34);noDamp.ropes[0].damping=0;damped.ropes[0].damping=4;noDamp.bodies[0].velocity=[0,-2];damped.bodies[0].velocity=[0,-2];const c=new SpiderSimulation(noDamp),d=new SpiderSimulation(damped);c.start();d.start();c.step();d.step();assert.ok(d.vy>c.vy);
 const velocity=[d.vx,d.vy];d.cut('a');assert.deepEqual([d.vx,d.vy],velocity);
});

test('a fast stroke cuts every crossed rope once while mouse/touch tolerances remain distinct',()=>{
 const game=new SpiderSimulation(draft(8));game.start();assert.deepEqual(game.cutStroke([-5,5.5],[5,5.5]),['a','middle','b']);assert.deepEqual(game.cutStroke([5,5.5],[-5,5.5]),[]);assert.equal(game.trace.length,3);
 const mouse=new SpiderSimulation(draft(1)),touch=new SpiderSimulation(draft(1));mouse.start();touch.start();assert.deepEqual(mouse.cutStroke([.17,5],[.17,5.8],.13),[]);assert.deepEqual(touch.cutStroke([.17,5],[.17,5.8],.20),['a']);
});

test('rotated thin hazards cannot be crossed by a fast prey between normal substeps',()=>{
 const spec=draft(1);spec.bodies[0].position=[0,3.1];spec.bodies[0].velocity=[0,-14];spec.objects=[{id:'thin',type:'CrystalObstacle',position:[0,2.8],w:1,h:.03,rotation:.25}];
 const game=new SpiderSimulation(spec);game.start();game.cut('a');for(let i=0;i<12&&game.state==='playing';i++)game.step();assert.equal(game.lossReason,'hazard');
});

test('moving platform position/velocity and repeated reset replay remain deterministic',()=>{
 const spec=draft(26);const a=replaySolution(spec).game,b=replaySolution(spec).game;assert.deepEqual([a.bodies,a.objects,a.trace,a.result,a.tick],[b.bodies,b.objects,b.trace,b.result,b.tick]);
 assert.ok(a.events.some(e=>e.type==='platform'&&e.id==='lift'),'reference physically lands on the moving collider');
 const game=new SpiderSimulation(spec);game.start();for(let i=0;i<35;i++)game.step();const moving=game.objects.find(o=>o.type==='MovingPlatform');assert.ok(moving);assert.ok(Number.isFinite(moving.vx)&&Number.isFinite(moving.vy));
 game.restart();const fresh=new SpiderSimulation(spec);fresh.start();assert.deepEqual([game.bodies,game.ropes,game.objects,game.trace],[fresh.bodies,fresh.ropes,fresh.objects,fresh.trace]);
});

test('debug trajectory predicts from a detached snapshot and cannot change a live attempt',()=>{
 const game=new SpiderSimulation(draft(4));game.start();game.cut('a');game.step();const before=JSON.stringify(game);
 const data=physicsDebugSnapshot(game,{trajectoryTicks:90});assert.equal(JSON.stringify(game),before);assert.ok(data.bodies.length&&data.anchors.length&&data.targets.length);assert.ok(data.trajectory.some(p=>p.points.length>1));assert.equal(data.tick,game.tick);
 assert.deepEqual(physicsDebugSnapshot(game,{trajectoryTicks:90}),data);assert.deepEqual(physicsDebugSnapshot(game,{trajectoryTicks:0}).trajectory,[]);
 game.pause();const paused=JSON.stringify(game);assert.ok(physicsDebugSnapshot(game).trajectory.length);assert.equal(JSON.stringify(game),paused);
});

test('debug line resources are pooled, bounded and disposed without creating renderer/loop',()=>{
 const root=new Group(),debug=createPhysicsDebug(root),game=new SpiderSimulation(draft(50));const line=debug.group.children[0],geometry=line.geometry,material=line.material,array=geometry.attributes.position.array;let geometryDisposals=0,materialDisposals=0;geometry.addEventListener('dispose',()=>geometryDisposals++);material.addEventListener('dispose',()=>materialDisposals++);
 for(let i=0;i<10;i++){debug.update(game,{trajectoryTicks:12});assert.equal(line.geometry,geometry);assert.equal(line.material,material);assert.equal(geometry.attributes.position.array,array);assert.ok(debug.group.userData.segments>0);assert.ok(geometry.drawRange.count<=array.length/3);}
 debug.dispose();debug.dispose();assert.equal(root.children.length,0);assert.equal(geometryDisposals,1);assert.equal(materialDisposals,1);
});
