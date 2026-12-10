import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Box3,Matrix4} from '../public/house/vendor.js';
import {createMapArt} from '../public/spider/map-art.js';
import cave from '../public/spider/environments/cave.js';
import garden from '../public/spider/environments/garden.js';
import forest from '../public/spider/environments/forest.js';
import warehouse from '../public/spider/environments/warehouse.js';
import kingdom from '../public/spider/environments/kingdom.js';
import {buildGardenScenery} from '../public/spider/garden-scenery.js';
import {buildForestScenery} from '../public/spider/forest-scenery.js';
import {buildWarehouseScenery} from '../public/spider/warehouse-scenery.js';
import {buildEnvironment} from '../public/spider/game-environment.js';

function instances(root){
 const out=[];root.updateMatrixWorld(true);
 root.traverse(node=>{
  if(!node.isMesh)return;node.geometry.computeBoundingBox();
  if(node.isInstancedMesh){for(let i=0;i<node.count;i++){
   const local=new Matrix4();node.getMatrixAt(i,local);
   out.push({node,matrix:new Matrix4().multiplyMatrices(node.matrixWorld,local)});
  }}else out.push({node,matrix:node.matrixWorld.clone()});
 });return out;
}
const fingerprint=root=>createHash('sha256').update(JSON.stringify(instances(root).map(({node,matrix})=>({
 vertices:Array.from(node.geometry.attributes.position.array),color:node.material.color?.getHex(),matrix:matrix.elements
})))).digest('hex');

test('cave uses bounded opaque 3D batches and leaves the complete actor volume clear',()=>{
 const art=createMapArt(),root=cave(art),all=instances(root);
 assert.equal(root.name,'spider-crystal-cave');assert.equal(root.userData.chapter,4);
 assert.ok(all.length>130&&all.length<210,`instances: ${all.length}`);
 const batches=root.children.filter(n=>n.isMesh);
 assert.ok(batches.length>5&&batches.length<24,`batches: ${batches.length}`);
 assert.ok(root.children.every(n=>n.isInstancedMesh));
 const clear=new Box3();clear.min.set(-3.6,.6,-.7);clear.max.set(3.6,7.2,2);
 for(const {node,matrix} of all){
  assert.equal(node.geometry.boundingBox.clone().applyMatrix4(matrix).intersectsBox(clear),false);
  assert.equal(node.material.transparent,false);assert.equal(node.material.emissive?.getHex()??0,0);
 }
 root.traverse(node=>{assert.ok(!node.isLight);assert.ok(!node.userData.collider);assert.ok(!node.userData.mapMotion);});
 const colors=new Set(all.map(({node})=>node.material.color.getHex()));
 for(const color of [0x9298af,0xaaa5bb,0x8cb9b6,0xb1d3d0,0xc7c9d8])assert.ok(colors.has(color));
 art.release(root);art.dispose();
});

test('cave differs from prior chapters and legacy cave, repeats deterministically, and preserves other adapters',()=>{
 const art=createMapArt(),root=cave(art),signature=fingerprint(root);
 for(const build of [garden,forest,warehouse,a=>buildEnvironment(a,4)]){
  const other=build(art);assert.notEqual(signature,fingerprint(other));art.release(other);
 }
 const repeated=cave(art);assert.equal(signature,fingerprint(repeated));art.release(repeated);
 for(const [adapter,expected] of [[garden,buildGardenScenery],[forest,buildForestScenery],[warehouse,buildWarehouseScenery],[kingdom,a=>buildEnvironment(a,5)]]){
  const actual=adapter(art),baseline=expected(art);
  assert.equal(fingerprint(actual),fingerprint(baseline));art.release(actual);art.release(baseline);
 }
 art.release(root);art.dispose();
});

test('cave rebuild shares cached shapes/materials and releases instance buffers before cache disposal',()=>{
 const art=createMapArt(),first=cave(art),geometries=new Set(),materials=new Set();
 first.traverse(n=>{if(n.isMesh){geometries.add(n.geometry);materials.add(n.material);}});
 let wrappers=0,expectedWrappers=0,goneGeometry=0,goneMaterial=0;
 first.traverse(n=>{if(n.isInstancedMesh){expectedWrappers++;n.addEventListener('dispose',()=>wrappers++);}});
 for(const g of geometries)g.addEventListener('dispose',()=>goneGeometry++);
 for(const m of materials)m.addEventListener('dispose',()=>goneMaterial++);
 art.release(first);assert.equal(wrappers,expectedWrappers);assert.equal(goneGeometry,0);assert.equal(goneMaterial,0);
 const second=cave(art);
 second.traverse(n=>{if(n.isMesh){assert.ok(geometries.has(n.geometry));assert.ok(materials.has(n.material));}});
 art.release(second);art.dispose();
 assert.equal(goneGeometry,geometries.size);assert.equal(goneMaterial,materials.size);
});
