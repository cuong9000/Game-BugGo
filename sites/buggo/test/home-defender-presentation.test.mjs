import test from 'node:test';import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Matrix4} from '../public/house/vendor.js';
import {createDefenderPresentation} from '../public/home-defender/presentation.js';
import {ActorBatchRenderer} from '../public/home-defender/actor-batch-renderer.js';
import {CameraFeedback} from '../public/home-defender/camera-feedback.js';
import {CrystalFeedback} from '../public/home-defender/crystal-feedback.js';
import {EffectObjectPool} from '../public/home-defender/effect-object-pool.js';
import {CombatVFX} from '../public/home-defender/combat-vfx.js';
import {HomeDefender} from '../public/home-defender/engine.js';
import {ENEMIES} from '../public/home-defender/config.js';

test('player damage does not shake the camera; critical and Boss feedback remain available',()=>{
 const fx=new CameraFeedback(),camera=new PerspectiveCamera(51,1,.1,100);camera.position.set(0,4,5);
 const position=camera.position.clone();
 for(let i=0;i<30;i++){fx.event({type:'hit',hp:100-i});fx.update(1/60,i/60,camera);assert.deepEqual(camera.position,position);assert.equal(camera.fov,51);}
 assert.equal(fx.shake,0);fx.event({type:'damage',critical:true});assert.ok(fx.shake>0);fx.reset();fx.event({type:'bossEnter'});assert.ok(fx.arrival>0);
});

test('player body renders with opaque surfaces and stable size without a damage shell',()=>{
 const art=createDefenderPresentation(),actor=art.character(),body=actor.root.getObjectByName('defender-player-body');
 assert.ok(body);assert.ok(body.children.filter(n=>n.isMesh).every(n=>!n.material.transparent));
 for(let i=0;i<90;i++){actor.update(1/60,i/60,{vx:0,vz:0},'playing',false);assert.ok(actor.root.visible&&body.visible);assert.deepEqual(actor.root.scale.toArray(),[1,1,1]);assert.equal(body.rotation.z,0);}
 art.dispose();
});

test('pooled insects respawn upright after repeated death rolls, including their health bars',()=>{
 const art=createDefenderPresentation();
 for(const [type,spec] of Object.entries(ENEMIES))for(const reduced of [false,true]){
  const e={type,radius:spec.radius,id:1,x:2,z:3,hp:spec.hp,maxHp:spec.hp};let rig=art.enemy(e);
  for(let cycle=0;cycle<8;cycle++){
   rig.rotation.set(.25,.6,1.45);rig.position.y=1.2;rig.scale.setScalar(.03);rig.userData.actor.rotation.set(.3,.4,.5);rig.userData.healthFill.parent.visible=false;rig.userData.flash.visible=true;rig.userData.flashTTL=.1;
   art.releaseEnemy(rig);const reused=art.enemy(e);assert.equal(reused,rig);art.animateEnemy(reused,e,{x:0,z:0},1/60,cycle,reduced);
   assert.deepEqual(reused.rotation.toArray(),[0,0,0,'XYZ']);assert.deepEqual(reused.scale.toArray(),[1,1,1]);
   assert.equal(reused.userData.actor.rotation.x,0);assert.equal(reused.userData.actor.rotation.z,0);
   assert.ok(reused.userData.healthFill.parent.visible);assert.equal(reused.userData.healthFill.scale.x,reused.userData.healthWidth);assert.equal(reused.userData.flash.visible,false);rig=reused;
  }art.releaseEnemy(rig);
 }art.dispose();
});

test('presentation reuses enemy rigs by species and actual collider size, restores hidden health and owns disposal',()=>{
 const art=createDefenderPresentation(),models=[];
 for(const [type,spec] of Object.entries(ENEMIES)){const e={type,radius:spec.radius},a=art.enemy(e);models.push(a);assert.equal(a.userData.legs.length,type==='spider'?8:6);a.userData.healthFill.parent.visible=false;art.releaseEnemy(a);const b=art.enemy(e);assert.equal(a,b);assert.ok(b.userData.healthFill.parent.visible);art.animateEnemy(b,{...e,id:1,x:1,z:2,hp:4,maxHp:10},{x:0,z:0},.1,2,false);assert.ok(Number.isFinite(b.userData.healthFill.scale.x));art.releaseEnemy(b);}
 assert.equal(art.stats().pooledEnemies,7);
 const normal=art.enemy({type:'ant',radius:.37}),elite=art.enemy({type:'ant',radius:.5365,elite:true});assert.notEqual(normal,elite);assert.ok(elite.userData.size>normal.userData.size);
 const room=art.room();assert.ok(room.children.filter(n=>n.isInstancedMesh).length<90);
 let disposed=0;normal.children[0].children.find(n=>n.isMesh).geometry.addEventListener('dispose',()=>disposed++);art.dispose();assert.equal(disposed,1);
});
test('actor batches preserve transformed positions and reduce 75 animated rigs into bounded shared draws',()=>{
 const art=createDefenderPresentation(),world=new Group();world.position.set(3,2,-1);world.scale.setScalar(.18);const batch=new ActorBatchRenderer(world),actors=[];
 for(let i=0;i<75;i++){const a=art.enemy({type:'spider',radius:.45});a.position.set(i%10,0,Math.floor(i/10));world.add(a);actors.push(a);}
 batch.sync(actors);assert.ok(batch.batches.size<20);assert.ok(batch.visibleParts>1500);assert.ok([...batch.batches.values()].every(b=>b.count<=b.instanceMatrix.count));
 const source=actors[0].userData.actor.children.find(n=>n.isMesh),instances=batch.batches.get(source.geometry.uuid+source.material.uuid),m=new Matrix4();instances.getMatrixAt(0,m);m.premultiply(world.matrixWorld);assert.ok(m.elements.every((v,i)=>Math.abs(v-source.matrixWorld.elements[i])<1e-5));assert.ok(!source.layers.isEnabled(0));
 actors[0].visible=false;const before=batch.visibleParts;batch.sync(actors);assert.ok(batch.visibleParts<before);batch.reset();assert.ok([...batch.batches.values()].every(b=>!b.visible));batch.dispose();art.dispose();
});
test('camera feedback honors reduced motion and settings; visual hit stop never suspends engine ticks',()=>{
 const fx=new CameraFeedback(),camera=new PerspectiveCamera(51,1,.1,100);camera.position.set(0,4,5);const before=camera.position.clone();fx.event({type:'bossEnter'});fx.update(.02,2,camera,{enabled:false});assert.deepEqual(camera.position,before);fx.update(.02,3,camera,{reduced:true});assert.deepEqual(camera.position,before);
 fx.update(.02,4,camera);assert.notDeepEqual(camera.position,before);fx.reset();assert.equal(fx.shake,0);
 const vfx=new CombatVFX(new Group()),game=new HomeDefender(7);game.start();vfx.event({type:'damage',x:0,z:0,critical:true,source:'electric'});const tick=game.waveTick;game.step();assert.equal(game.waveTick,tick+1);assert.ok(vfx.hitStop>0);vfx.dispose();
});
test('directed spray particles remain within the configured range at emission and never mutate attack payloads',()=>{
 const fx=new CombatVFX(new Group()),event=Object.freeze({type:'attack',weapon:'spray',x:9,z:0,from:Object.freeze({x:0,z:0}),range:3.1});fx.event(event);const used=fx.pool.filter(p=>p.ttl>0);assert.ok(used.length>0);assert.ok(used.every(p=>Math.hypot(p.x,p.z)<event.range+.1));assert.equal(event.x,9);fx.dispose();
});
test('adaptive quality responds to sustained 37 FPS instead of waiting for worse than 35 FPS',()=>{const fx=new CombatVFX(new Group());for(let i=0;i<120;i++)fx.sampleFrame(.0267);assert.equal(fx.quality,'low');fx.dispose();});
test('Boss hazard warnings match the existing area while summon/shield never show a damage circle',()=>{const fx=new CombatVFX(new Group());fx.event({type:'bossWarning',kind:'shield',x:0,z:0});fx.event({type:'bossWarning',kind:'summon',x:0,z:0});assert.ok(fx.rings.every(r=>r.ttl===0));fx.event({type:'bossWarning',kind:'storm',x:1,z:2});assert.equal(fx.rings.find(r=>r.ttl>0).range,2);fx.dispose();});
test('crystal collection and weapon effects use bounded reusable pools',()=>{
 const art=createDefenderPresentation(),world=new Group(),fx=new CrystalFeedback(world,v=>art.crystal(v));for(let i=0;i<40;i++)fx.collect({x:2,z:1});assert.equal(fx.pool.filter(p=>p.ttl>0).length,16);fx.update(.2,{x:0,z:0});assert.ok(fx.pool[0].mesh.position.x<2);fx.reset();assert.ok(fx.pool.every(p=>!p.mesh.visible));fx.dispose();
 const pool=new EffectObjectPool(2),item={mesh:new Group(),poolKey:'racket'};pool.release(item);assert.equal(pool.take('racket'),item);assert.equal(pool.count,0);pool.dispose();art.dispose();
});
