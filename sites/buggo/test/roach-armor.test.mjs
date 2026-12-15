import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,Group,Mesh,MeshStandardMaterial,SphereGeometry,PerspectiveCamera,Vector3} from '../public/house/vendor.js';
import {createRunnerHero,poseRunner} from '../public/cockroach/runner-hero.js';
import {frameRunner} from '../public/cockroach/runner-track.js';
import {RoachRunner} from '../public/cockroach/runner-engine.js';

test('house roach keeps its palette, six animated legs and dash without changing game data',()=>{
 const world=new Group(),geo={sphere:new SphereGeometry(1,12,8)},paint=new Map();
 function shape(parent,type,color,x,y,z,sx=1,sy=sx,sz=sx){
  if(!paint.has(color))paint.set(color,new MeshStandardMaterial({color}));
  const mesh=new Mesh(geo[type],paint.get(color));
  mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;
 }
 const hero=createRunnerHero(world,{geo,shape}),game=new RoachRunner(1);
 assert.deepEqual([hero.legs.length,hero.wings.length,hero.eyes.length,hero.feelers.length],[6,2,2,2]);
 const tint=part=>new Color().fromBufferAttribute(part.children[0].geometry.attributes.color,0).getHex();
 assert.equal(tint(hero.face.getObjectByName('head')),0xe7843d);
 assert.deepEqual(hero.wings.map(wing=>tint(wing.children[0])),[0xbc6b39,0xa85a30]);
 assert.deepEqual(hero.feelers.map(tint),[0x925131,0x925131]);
 assert.ok(hero.eyes.every(eye=>eye.children[0].material.roughness<hero.shell.roughness));
 poseRunner(hero,game,3.6,true,false,false);
 assert.ok(hero.eyes.every(eye=>eye.scale.y<.1));
 game.state='playing';game.distance=1;
 const before=JSON.stringify(game);
 poseRunner(hero,game,4,false,false,false);
 assert.equal(hero.body.rotation.y,Math.PI);
 assert.deepEqual(hero.legs.map((l,i)=>l.position.y>[.2,.44,.65][i%3]),[false,true,false,true,false,true]);
 assert.equal(JSON.stringify(game),before);
 game.dashTime=.2;
 poseRunner(hero,game,5,false,false,false);
 assert.equal(hero.shell.emissive.getHex(),0x006e86);
 world.updateMatrixWorld();
 world.traverse(object=>assert.ok(object.matrixWorld.elements.every(Number.isFinite)));
 const disposed=new Set();
 for(const material of hero.materials)material.addEventListener('dispose',()=>disposed.add(material));
 hero.dispose();
 assert.equal(disposed.size,hero.materials.length);
 for(const asset of [...Object.values(geo),...paint.values()])asset.dispose();
});

test('reduced motion positions the preview beside or above the controls and clears the offset for play',()=>{
 const room={x:-2,y:1};
 for(const [w,h] of [[1440,900],[568,320],[390,844],[320,568]]){
  const camera=new PerspectiveCamera(50,w/h,.01,150);
  frameRunner(camera,room,w/h,12,true);
  camera.updateMatrixWorld();
  const center=new Vector3(room.x,room.y+.18+1.08*.12,.48).project(camera);
  assert.ok(Math.abs(center.x-(w>h ? .433 : .053))<1e-6);
  assert.ok(Math.abs(center.y-(w>h ? -.02 : .5))<1e-6);
  camera.updateProjectionMatrix();
  assert.deepEqual(camera.projectionMatrix.elements.slice(8,10),[0,0]);
 }
});
