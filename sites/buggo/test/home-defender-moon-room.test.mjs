import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from '../public/house/vendor.js';
import {createDefenderPresentation} from '../public/home-defender/presentation.js';
import {ActorBatchRenderer} from '../public/home-defender/actor-batch-renderer.js';
import {ENEMIES,ARENA} from '../public/home-defender/config.js';

test('the night scene batches static furniture and releases shared surfaces once',()=>{
 const art=createDefenderPresentation(),room=art.room(),mascot=art.mascot();
 const batches=room.children.filter(o=>o.isInstancedMesh);
 assert.ok(batches.length<=8);
 assert.ok(batches.reduce((n,b)=>n+b.count,0)>150);
 const rug=room.getObjectByName('woven-moon-rug');
 assert.ok(rug.scale.x>ARENA.x*2&&rug.scale.y>ARENA.z*2);
 const resources=new Set(batches);
 for(const root of [room,mascot.root])root.traverse(n=>{
  if(n.isMesh){resources.add(n.geometry);resources.add(n.material);}
 });
 const counts=new Map();
 for(const r of resources)r.addEventListener('dispose',()=>counts.set(r,(counts.get(r)??0)+1));
 art.dispose();
 for(const r of resources)assert.equal(counts.get(r),1);
});

test('menu character stays framed across aspect changes and respects reduced motion',()=>{
 const art=createDefenderPresentation(),mascot=art.mascot(),world=new Group();
 world.scale.setScalar(.18);world.position.set(2,3,0);world.add(mascot.root);
 const vector=new Vector3();
 for(const [w,h] of [[1440,900],[390,844],[320,568],[820,1024],[844,390]]){
  const aspect=w/h,landscape=h<=540&&aspect>1;
  const camera=new PerspectiveCamera(51,aspect,.035,100);
  camera.position.set(2,6.1,2.2);camera.lookAt(world.position);camera.updateMatrixWorld();
  function sample(t,reduced){
   mascot.pose(camera,world,t,reduced,aspect,landscape);world.updateMatrixWorld();
   const result=[];
   mascot.root.traverse(n=>{if(n.isMesh)result.push(...n.matrixWorld.elements);});
   return result;
  }
  assert.deepEqual(sample(1,true),sample(3,true));
  assert.notDeepEqual(sample(1,false),sample(3,false));
  vector.setFromMatrixPosition(mascot.root.matrixWorld).project(camera);
  assert.ok(Math.abs(vector.x)<.6&&Math.abs(vector.y)<.6);
  assert.ok(landscape?vector.x<-.3:vector.y>.3);
 }
 art.dispose();
});

test('a full mosquito swarm fits the shared GPU batches and retains the authored radius',()=>{
 const art=createDefenderPresentation(),world=new Group(),batch=new ActorBatchRenderer(world);
 const swarm=Array.from({length:ARENA.maxEnemies},(_,id)=>{
  const e={id,type:'mosquito',x:id%7,z:id%4,hp:10,maxHp:10,radius:ENEMIES.mosquito.radius};
  const actor=art.enemy(e);world.add(actor);
  assert.equal(actor.userData.legs.length,6);assert.equal(actor.userData.wings.length,2);
  assert.equal(actor.userData.size,e.radius);
  art.animateEnemy(actor,e,{x:0,z:0},1/60,1,false);
  return actor;
 });
 batch.sync(swarm,{lowGeometry:art.lowGeometry,shadows:false});
 let expected=0;for(const actor of swarm)actor.traverseVisible(n=>{if(n.isMesh)expected++;});
 assert.equal(batch.visibleParts,expected);assert.ok(batch.batches.size<20);
 batch.dispose();art.dispose();
});
