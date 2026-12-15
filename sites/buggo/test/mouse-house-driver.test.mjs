import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,PerspectiveCamera,Vector3} from 'three';
import {createKartFactory} from '../public/mouse/premium-karts.js';
import {CombatRacing} from '../public/mouse/combat-racing.js';
import {createRacingCamera,frameMousePortrait} from '../public/mouse/racing-camera.js';

test('house mouse keeps the kitchen palette, shared glossy eyes and releasable parts',()=>{
 const factory=createKartFactory(),kart=factory.make(0);
 const face=kart.head.children.find(n=>n.isMesh);
 assert.equal(new Color().fromBufferAttribute(face.geometry.attributes.color,0).getHex(),0x9e9bb9);
 const [left,right]=kart.eyes.map(eye=>eye.children[0]);
 assert.equal(left.geometry,right.geometry);
 assert.ok(left.material.roughness<face.material.roughness);
 assert.equal(kart.wheels[0].children[0].geometry,kart.wheels[1].children[0].geometry);
 const resources=new Set();
 kart.group.traverse(n=>{if(n.isMesh){resources.add(n.geometry);resources.add(n.material);}});
 for(const resource of resources)resource.addEventListener('dispose',()=>resources.delete(resource));
 factory.dispose();
 assert.equal(resources.size,0);
});

test('the same driver puts the cheese down for racing and respects reduced motion',()=>{
 const factory=createKartFactory(),kart=factory.make(0);
 const pose=(time,options)=>factory.animate(kart,{time,speed:0,preview:true,...options},1/60);
 pose(3.12);
 assert.ok(kart.eyes.every(eye=>eye.scale.y<.1));
 assert.ok(kart.wedge.visible&&kart.hands[1].rotation.y>.5);
 pose(3.12,{reduced:true});
 const head=kart.head.quaternion.clone();
 pose(7,{reduced:true});
 assert.ok(head.equals(kart.head.quaternion));
 assert.ok(kart.eyes.every(eye=>eye.scale.y===1));
 pose(8,{preview:false,speed:10,steer:1,boost:true});
 assert.equal(kart.wedge.visible,false);
 assert.equal(kart.hands[1].rotation.y,0);
 assert.ok(kart.head.rotation.y<0&&kart.steering.rotation.z<0);
 kart.group.updateMatrixWorld();
 kart.group.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
 factory.dispose();
});

test('portrait leaves room for instructions and restores centred chase framing without moving the racer',()=>{
 const game=new CombatRacing(91),room={x:1.5,y:2.2},p={...game.position};
 for(const [w,h,x,y] of [[1440,900,.7125,.5265],[390,844,.5,.291]]){
  const camera=new PerspectiveCamera(67,w/h);
  frameMousePortrait(camera,game,room,w,h,1,true);
  camera.updateMatrixWorld();
  const target=new Vector3(room.x+p.x*.12,room.y+.18+(p.y+1.21)*.12,p.z*.12).project(camera);
  assert.ok(Math.abs((target.x+1)/2-x)<1e-6&&Math.abs((1-target.y)/2-y)<1e-6);
  createRacingCamera().update(camera,game,room,w,h,1/60,true);
  assert.ok(camera.projectionMatrix.elements.slice(8,10).every(v=>v===0));
  assert.deepEqual({...game.position},p);
 }
});
