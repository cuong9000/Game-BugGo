import test from 'node:test';
import assert from 'node:assert/strict';
import {createPortraitWeb} from '../public/spider/creatures.js';
import {Group} from '../public/house/vendor.js';
import {SpiderPuzzle} from '../public/spider/engine.js';
import {loadAllChapters} from '../public/spider/levels.js';
import {createGameplayObjects} from '../public/spider/game-objects.js';

test('detailed Three.js actors follow the 50 puzzles without editing simulation state',async()=>{
 await loadAllChapters();
 const root=new Group(),objects=createGameplayObjects(root,{detailed:true});
 try{
  for(let level=1;level<=50;level++){
   const game=new SpiderPuzzle(level);game.start();
   const state=()=>JSON.stringify([game.tick,game.ropes,game.bodies,game.targets,game.objects,game.stars,game.events,game.trace]);
   const before=state();
   objects.reset(game);
   objects.update(game,1,false);
   objects.update(game,2,true);
   assert.equal(state(),before);
   root.updateMatrixWorld(true);
   root.traverseVisible(node=>{
    assert.ok(node.matrixWorld.elements.every(Number.isFinite),'level '+level);
    if(node.isInstancedMesh)assert.ok(node.instanceMatrix.array.every(Number.isFinite),'level '+level);
   });
   const active=[...objects.pool.values()].filter(a=>a.node.visible);
   const spiders=active.filter(a=>a.type==='Spider');
   assert.equal(spiders.length,game.targets.length);
   for(const {refs} of spiders){
    assert.equal(refs.legs.length,8);
    assert.equal(refs.eyes.length,2);
    assert.ok(refs.eyes.every(eye=>eye.scale.y===1));
   }
   for(const {refs,state,node} of active.filter(a=>a.type==='Rope'||a.type==='ElasticRope')){
    const body=game.bodies.find(b=>b.id===state.body);
    assert.ok(Math.abs(node.scale.y-Math.hypot(body.x-state.anchor[0],body.y-state.anchor[1]))<1e-8);
    assert.ok(refs.edge.scale.x>refs.thread.scale.x);
   }
  }
 }finally{objects.dispose();}
 assert.equal(root.children.length,0);
});
test('portrait has the seven house abdomen bands, dark feet and a single batched hand web',()=>{
 const objects=createGameplayObjects(new Group(),{detailed:true});
 const web=createPortraitWeb(objects.art);
 try{
  const colors=[];
  objects.mascot.traverse(node=>{if(node.isMesh)colors.push(node.material.color.getHex());});
  for(const color of [0x9e4529,0xc66634,0xde803a,0xb45a35,0xec8a42,0xbc5a31,0xe48139,0xf19145]){
   assert.ok(colors.includes(color));
  }
  assert.equal(colors.filter(c=>c===0x904e3a).length,8);
  assert.equal(web.children.length,1);
  assert.equal(web.children[0].count,8*(1+2*3)+1);
  assert.ok(web.children[0].instanceMatrix.array.every(Number.isFinite));
 }finally{
  objects.art.release(web);
  objects.dispose();
 }
});
