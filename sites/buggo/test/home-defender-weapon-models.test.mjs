import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createWeaponModels,WEAPON_MODEL_TYPES,weaponIconPath} from '../public/home-defender/weapon-models.js';
import {createDefenderPresentation} from '../public/home-defender/presentation.js';
import {basicColors} from '../public/home-defender/gear-art.js';
import {weaponVisual} from '../public/home-defender/weapon-visual-config.js';

test('all eight designs use solid 3D surfaces, signature Basic enamel and level accents',()=>{
 const factory=createWeaponModels();
 for(const type of WEAPON_MODEL_TYPES)for(let level=1;level<=5;level++){
  const root=factory.create(type,level),parts=[];root.traverse(node=>{if(node.isMesh||node.isLineSegments)parts.push(node);});
  assert.ok(parts.length>=6,type);assert.equal(root.userData.weaponType,type);assert.equal(root.userData.visualLevel,level);
  assert.ok(parts.every(n=>n.isMesh && n.material.isMeshStandardMaterial && !n.material.wireframe));
  assert.equal(root.userData.outline,false);
  const enamel=parts.find(n=>n.name==='paint');
  assert.equal(enamel.material.color.getHex(),level===1?basicColors[type]:weaponVisual(level).webglColor);
  assert.ok(parts.length<=9,'one draw per finish');
  assert.ok(parts.some(n=>n.name==='gold')&&parts.some(n=>n.name==='ink'));
  const triangles=parts.reduce((sum,n)=>sum+n.geometry.index.count/3,0);
  assert.ok(triangles>1000&&triangles<=8500,type+' '+triangles);
  for(const part of parts){
   const g=part.geometry;
   assert.ok(g.attributes.normal.array.every(Number.isFinite));
   assert.equal(g.attributes.normal.count,g.attributes.position.count);
   assert.ok(g.boundingSphere.radius>0&&g.boundingSphere.radius<2);
  }
 }
 const before=factory.stats();for(let i=0;i<100;i++)factory.create('electric',3);assert.deepEqual(factory.stats(),before);
 factory.dispose();assert.deepEqual(factory.stats(),{geometries:0,materials:0});assert.throws(()=>factory.create('gun',2));
});

test('every model and level has a generated WebP icon in the runtime asset directory',async()=>{
 for(const type of WEAPON_MODEL_TYPES)for(let level=1;level<=5;level++){
  const path=weaponIconPath(type,level),bytes=await readFile(new URL('../public'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(bytes.length>200);
 }
});

test('each design shares geometry across all tiers and disposable resources across instances',()=>{
 const kit=createWeaponModels(),resources=new Set(),released=new Map();
 assert.equal(WEAPON_MODEL_TYPES.length,8);
 for(const id of WEAPON_MODEL_TYPES){
  const first=kit.create(id),last=kit.create(id,5);
  assert.notEqual(first,last);
  assert.equal(first.children.length,last.children.length);
  for(const [i,part] of first.children.entries()){
   assert.equal(part.geometry,last.children[i].geometry);
   resources.add(part.geometry);resources.add(part.material);resources.add(last.children[i].material);
  }
 }
 for(const resource of resources)resource.addEventListener('dispose',()=>released.set(resource,(released.get(resource)??0)+1));
 kit.dispose();kit.dispose();
 for(const resource of resources)assert.equal(released.get(resource),1);
});

test('after leaving the shop, the held model matches the inventory even before the next animation',()=>{
 const art=createDefenderPresentation(),hero=art.character();
 function equipped(){
  const items=[];
  hero.root.traverseVisible(node=>{
   if(node.userData.weaponType)items.push([node.userData.weaponType,node.userData.visualLevel]);
  });
  return items;
 }
 assert.deepEqual(equipped(),[['electric',1]]);
 hero.syncLoadout([{type:'electric',level:2},{type:'wind',level:3}]);
 assert.deepEqual(equipped(),[['electric',2]]);
 hero.syncLoadout([{type:'pet',level:2},{type:'wind',level:3}]);
 assert.deepEqual(equipped(),[['wind',3]]);
 hero.syncLoadout([{type:'pet',level:2}]);
 assert.deepEqual(equipped(),[]);
 hero.reset();
 assert.deepEqual(equipped(),[['electric',1]]);
 art.dispose();
});
