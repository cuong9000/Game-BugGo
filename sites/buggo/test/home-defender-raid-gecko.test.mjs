import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Group,Vector3} from '../public/house/vendor.js';
import {createRaidGecko} from '../public/home-defender/raid-gecko.js';
import {itemArt} from '../public/home-defender/item-art.js';

const hero={x:0,z:0};
const follower={owned:true,level:1,x:-.8,z:.5,state:'follow',retreat:0};

test('four forms change colour and silhouette without rebuilding the companion',()=>{
 for(const compact of [true,false]){
  const rig=createRaidGecko({compact}),root=rig.root,part=name=>root.getObjectByName(name);
  assert.ok(!root.visible);
  const head=part('head').geometry,skin=new Set(),before=[];
  root.traverse(n=>{if(n.geometry)before.push(n.geometry)});
  for(const level of [1,2,3,4,1]){
   rig.update({...follower,level},hero,1/60,1,false);
   assert.equal(part('head').geometry,head);
   skin.add(head.attributes.color.array.slice(0,3).join());
   assert.equal(part('temple-guards').visible,level>=2);
   assert.equal(part('ear-fins').visible,level>=3);
   assert.equal(part('plume').visible,level===4);
   let triangles=0,draws=0;
   root.traverseVisible(n=>{
    if(!n.isMesh)return;
    assert.ok(before.includes(n.geometry));
    const {index,attributes}=n.geometry;
    assert.ok(attributes.position.array.every(Number.isFinite));
    assert.equal(attributes.position.count,attributes.normal.count);
    if(n.name!=='contact')assert.equal(attributes.position.count,attributes.color.count);
    triangles+=index.count/3;draws++;
   });
   assert.ok(draws<=23);
   assert.ok(triangles<(compact?16000:26000),String(triangles));
  }
  assert.equal(skin.size,4);rig.dispose();
 }
});

test('stride follows actual displacement, attack tracks the mouth, pause and reduced motion stay still',()=>{
 const rig=createRaidGecko(),part=name=>rig.root.getObjectByName(name);
 const pet=Object.freeze({...follower});
 rig.update(pet,hero,0,0,false);
 const foot=part('fore-left'),tail=part('tail-5');
 const initialYaw=rig.root.rotation.y,initialZ=foot.position.z,initialTail=tail.rotation.y;
 assert.ok(rig.root.position.x<pet.x);
 const moved=Object.freeze({...pet,x:-.51});
 rig.update(moved,hero,.055,.055,false);
 assert.ok(rig.root.rotation.y>initialYaw&&rig.root.rotation.y<Math.PI/2);
 assert.notEqual(foot.position.z,initialZ);assert.notEqual(tail.rotation.y,initialTail);
 assert.notEqual(foot.position.y,part('fore-right').position.y);
 function pose(){
  rig.root.updateMatrixWorld();const values=[];
  rig.root.traverseVisible(n=>values.push(...n.matrixWorld.elements));
  return values;
 }
 const snapshot=pose();rig.update(moved,hero,0,.055,false);assert.deepEqual(pose(),snapshot);
 const target={x:-3,z:.5};
 rig.update(moved,hero,.1,.155,false,target,true);
 assert.ok(part('jaw').rotation.x>.35);
 assert.ok(rig.mouth.getWorldPosition(new Vector3()).x<rig.root.position.x-.65);
 rig.update(moved,hero,1,1,true);
 const still=pose();rig.update(moved,hero,1,3.1,true);assert.deepEqual(pose(),still);
 rig.dispose();
});

test('turning left keeps the companion clear of the hero while aiming returns to the simulation',()=>{
 const rig=createRaidGecko();
 let pet=follower;
 for(let i=0;i<15;i++){
  const player={x:-i*.13,z:0};
  pet=Object.freeze({...follower,x:-.8-i*.07,z:.6});
  rig.update(pet,player,1/30,i/30,false);
  if(i>10)assert.ok(rig.root.position.z-player.z>1.32);
 }
 rig.update(pet,hero,1/30,.53,true,{x:-4,z:0},true);
 assert.equal(rig.root.position.x,pet.x);assert.equal(rig.root.position.z,pet.z);
 rig.dispose();
});

test('sale, retreat, rejoin and unmount leave no stale poses or orphan resources',()=>{
 const world=new Group(),rig=createRaidGecko(),root=rig.root;
 world.add(root);rig.update({...follower,level:4},hero,0,0,false);
 rig.update({...follower,retreat:3},hero,1/60,1,false);assert.equal(root.visible,false);
 rig.update(follower,hero,1/60,2,false);assert.equal(root.visible,true);
 assert.equal(root.getObjectByName('plume').visible,false);
 rig.update({...follower,owned:false},hero,1/60,3,false);assert.equal(root.visible,false);
 const resources=new Set(),disposed=[];
 root.traverse(n=>{if(n.isMesh){resources.add(n.geometry);resources.add(n.material);}});
 for(const resource of resources)resource.addEventListener('dispose',()=>disposed.push(resource));
 rig.dispose();assert.equal(disposed.length,resources.size);assert.equal(new Set(disposed).size,resources.size);
 assert.equal(world.children.length,0);
});

test('shop, inventory and HUD use the rendered companion icons for the four valid stages',async()=>{
 const seen=new Set();
 for(let level=1;level<=4;level++){
  const html=itemArt('pet',level);
  assert.match(html,/data-renderer="threejs"/);assert.doesNotMatch(html,/<svg|data-weapon-level/);
  const src=html.match(/src="([^"]+)"/)[1];
  assert.equal(src,'/assets/home-defender/pets/gecko-'+level+'.webp');
  const bytes=await readFile(new URL('../public'+src,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.ok(bytes[20]&16);
  assert.equal(bytes.readUIntLE(24,3)+1,256);assert.equal(bytes.readUIntLE(27,3)+1,256);
  seen.add(bytes.toString('base64'));
 }
 assert.equal(seen.size,4);assert.equal(itemArt('pet',5),itemArt('pet',4));
});
