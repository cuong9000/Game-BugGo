import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../public/house/vendor.js';
import {Colony,CONFIG} from '../public/ants/engine.js';
import {createFoundryKit} from '../public/ants/foundry-kit.js';
import {buildDepot} from '../public/ants/depot.js';
import {porter,cargo,predator} from '../public/ants/cargo-actors.js';
import {skillArt} from '../public/ants/skill-art.js';

function count(world){
 let draws=0,triangles=0;
 for(const mesh of world.children){
  if(!mesh.visible)continue;
  draws++;triangles+=mesh.geometry.index.count*mesh.count/3;
  assert.ok(mesh.count>0&&mesh.count<=mesh.instanceMatrix.count);
  assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  assert.ok(mesh.instanceColor.array.every(Number.isFinite));
 }
 return {draws,triangles};
}

for(const compact of [false,true])test('depot and full colony reuse batches at '+(compact?'mobile':'desktop')+' detail',()=>{
 const world=new Group(),kit=createFoundryKit(world,compact);
 buildDepot(kit.batch('depot'),CONFIG);
 const crew=kit.batch('crew'),game=new Colony(141);
 const ants=Array.from({length:30},(_,i)=>({...game.ant(i),vx:1.6,vz:2,x:i%6,z:Math.floor(i/6)}));
 const food=Array.from({length:48},(_,i)=>({...game.food[i%18],type:i%9}));
 const snapshot=JSON.stringify({ants,food});
 function frame(t){
  crew.begin();
  for(const ant of ants)porter(crew,ant,10,t,ant.id===0);
  for(const item of food)cargo(crew,item,ants[0],ants,10,t,false);
  for(let k=0;k<2;k++)predator(crew,{kind:k,x:0,z:0},t,.1);
  crew.end();
 }
 frame(.25);
 const meshes=[...world.children],data=count(world);
 console.log(compact?'mobile':'desktop',data);
 const legs=world.children.find(m=>m.name==='crew-rod'),pose=legs.instanceMatrix.array.slice(0,16);
 frame(.38);assert.notDeepEqual(legs.instanceMatrix.array.slice(0,16),pose);
 assert.equal(world.children.length,meshes.length);
 assert.ok(world.children.every(m=>meshes.includes(m)));
 assert.equal(JSON.stringify({ants,food}),snapshot);
 assert.ok(data.draws<35);assert.ok(data.triangles<(compact?300000:750000));
 crew.begin();porter(crew,ants[0],1,0,true);crew.end();
 assert.ok(count(world).triangles<data.triangles);
 const resources=new Set(),disposed=new Set();
 for(const mesh of world.children)for(const obj of [mesh,mesh.material,mesh.geometry])resources.add(obj);
 for(const obj of resources)obj.addEventListener('dispose',()=>disposed.add(obj));
 kit.dispose();assert.equal(world.children.length,0);assert.equal(resources.size,disposed.size);
});

test('all food and hazard types, carry stages and skill glyphs are available',()=>{
 const world=new Group(),kit=createFoundryKit(world),batch=kit.batch('test');
 const [hero]=new Colony().ants;
 for(let type=0;type<CONFIG.food.length;type++)for(const status of ['ground','lift','carry']){
  batch.begin();cargo(batch,{type,id:2,team:[0],x:0,z:0,status,lift:.16},hero,[hero],5,.3,true);batch.end();
  assert.ok(count(world).triangles>0);
 }
 for(let kind=0;kind<5;kind++){
  batch.begin();predator(batch,{kind,id:80,x:1,z:2},.2,.1);batch.end();assert.ok(count(world).triangles>0);
 }
 const icons=CONFIG.skills.map((_,i)=>skillArt(i));
 assert.equal(new Set(icons).size,7);assert.ok(icons.every(icon=>icon.includes('<path')&&!icon.includes('undefined')));
 kit.dispose();
});

test('house worker keeps its three warm segments and only holds a biscuit in the preview',()=>{
 const [ant]=new Colony(9).ants;
 const pieces=[];
 const batch={push(){},pop(){},shadow(){},put:(kind,color)=>pieces.push({kind,color})};
 for(const preview of [true,false]){
  pieces.length=0;
  porter(batch,ant,1,0,true,false,preview,true);
  assert.deepEqual(pieces.filter(p=>p.kind==='chitin').slice(0,3).map(p=>p.color),[0xa84b33,0xdd6d48,0xe97555]);
  assert.equal(pieces.filter(p=>p.kind==='smile').length,1);
  assert.equal(pieces.filter(p=>p.kind==='rod'&&p.color===0x703c3a).length,12);
  assert.equal(pieces.some(p=>p.color===0xe3a953),preview);
  assert.equal(pieces.some(p=>p.kind==='arc'),!preview);
 }
});
