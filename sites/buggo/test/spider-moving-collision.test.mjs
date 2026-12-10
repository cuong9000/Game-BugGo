import test from 'node:test';
import assert from 'node:assert/strict';
import {SpiderSimulation,colliderSpeedBound} from '../public/spider/physics.js';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/levels.js';
await loadAllChapters();
test('a fast thin moving hazard cannot tunnel through a stationary prey',()=>{
 const spec=structuredClone(SPIDER_LEVELS[0]);spec.gravity=[0,0];spec.bodies[0].position=[0,3];spec.ropes=[];spec.targets[0].position=[4,1];spec.solution={actions:[]};
 spec.objects=[{id:'fast-wall',type:'CrystalObstacle',position:[-.5,3],w:.01,h:1,motion:{x:12,speed:12}}];
 const game=new SpiderSimulation(spec);game.start();game.step();assert.equal(game.state,'lost');assert.equal(game.lossReason,'hazard');
 assert.equal(game.events.filter(event=>event.type==='lost').length,1);
});
test('all current campaign kinematic speed bounds retain the original minimum two substeps',()=>{
 // This fix affects faster custom/future objects, not existing authored level motion.
 for(const spec of SPIDER_LEVELS)for(const object of spec.objects){
  const speed=colliderSpeedBound({...object,state:object.type==='MovingDoor'?'active':'idle',open:0});
  assert.ok(speed<=9.6,`level${spec.id} object${object.id}: ${speed}`);
 }
});
