import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3,CylinderGeometry,SphereGeometry} from 'three';
import {createKartFactory} from '../public/mouse/premium-karts.js';
import {createTrackCheese} from '../public/mouse/racing-art.js';
import {TRACK_LENGTH,trackPosition} from '../public/mouse/combat-racing.js';

test('house mouse keeps uncovered ears and shared glossy eyes when turning in the night kart',()=>{
 const factory=createKartFactory(),kart=factory.make(0);
 assert.equal(kart.head.getObjectByName('mouse-goggles'),undefined);
 assert.equal(kart.ears.length,2);
 assert.equal(kart.eyes[0].children[0].geometry,kart.eyes[1].children[0].geometry);
 const lamps=kart.chassis.getObjectByName('kart-lights');
 assert.equal(lamps.children.length,1);
 assert.equal(lamps.children[0].material.toneMapped,false);
 const initial=lamps.children[0].matrixWorld.clone();
 factory.animate(kart,{time:1.2,speed:13,steer:.9},1/60);
 kart.group.updateMatrixWorld(true);
 assert.ok(kart.ears.every(ear=>ear.parent===kart.head));
 assert.ok(kart.head.rotation.y<0);
 assert.ok(lamps.children[0].matrixWorld.equals(initial));
 assert.ok(kart.wheels[0].children[0].geometry===kart.wheels[1].children[0].geometry);
 factory.dispose();
});

test('batched cheese follows the ramp and hides collected, out-of-range and preview pickups',()=>{
 const world=new Group(),geo={cheese:new CylinderGeometry(),sphere:new SphereGeometry()};
 const active={progress:.23*TRACK_LENGTH,lane:1.75};
 const game={cheese:[active,{...active,collected:true},{...active,progress:-5},{...active,progress:.8*TRACK_LENGTH}],progress:0};
 const snacks=createTrackCheese(world,geo,game.cheese.length);
 snacks.update(game,0,true);
 assert.ok(world.children.every(m=>!m.visible));
 snacks.update(game,0,false);
 assert.deepEqual(world.children.map(m=>m.count),[1,2,1]);
 const matrix=new Matrix4();
 world.children[0].getMatrixAt(0,matrix);
 const actual=new Vector3().setFromMatrixPosition(matrix);
 const p=trackPosition(active.progress,active.lane);
 assert.ok(actual.distanceTo(new Vector3(p.x,p.y+.54,p.z))<1e-5);
 active.collected=true;
 snacks.update(game,1,false);
 assert.ok(world.children.every(m=>!m.visible&&m.count===0));
 const disposed=new Set();
 for(const m of world.children)m.addEventListener('dispose',()=>disposed.add(m));
 snacks.dispose();
 assert.equal(disposed.size,3);
 assert.equal(world.children.length,0);
 geo.cheese.dispose();geo.sphere.dispose();
});
