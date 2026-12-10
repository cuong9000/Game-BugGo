import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Matrix4} from '../public/house/vendor.js';
import {createMapArt} from '../public/spider/map-art.js';
import warehouse from '../public/spider/environments/warehouse.js';
import garden from '../public/spider/environments/garden.js';
import forest from '../public/spider/environments/forest.js';
import kingdom from '../public/spider/environments/kingdom.js';
import {buildGardenScenery} from '../public/spider/garden-scenery.js';
import {buildForestScenery} from '../public/spider/forest-scenery.js';
import {buildEnvironment} from '../public/spider/game-environment.js';

function instances(root){
 const out=[];root.updateMatrixWorld(true);
 root.traverse(node=>{
  if(!node.isMesh)return;node.geometry.computeBoundingBox();
  if(node.isInstancedMesh){for(let i=0;i<node.count;i++){const matrix=new Matrix4();node.getMatrixAt(i,matrix);out.push({node,matrix:new Matrix4().multiplyMatrices(node.matrixWorld,matrix)});}}
  else out.push({node,matrix:node.matrixWorld.clone()});
 });return out;
}
const fingerprint=root=>instances(root).map(({node,matrix})=>({vertices:Array.from(node.geometry.attributes.position.array),color:node.material.color?.getHex(),matrix:matrix.elements}));

 test('warehouse framing is bounded, opaque batched 3D outside the complete actor volume',()=>{
 const art=createMapArt(),root=warehouse(art),all=instances(root);
 assert.equal(root.name,'spider-abandoned-warehouse');assert.equal(root.userData.chapter,3);
 assert.ok(all.length>180&&all.length<280,`instances: ${all.length}`);
 assert.ok(root.children.length<28,`batches: ${root.children.length}`);
 assert.ok(root.children.every(n=>n.isInstancedMesh));
 const clear=new Box3();clear.min.set(-3.6,.6,-.7);clear.max.set(3.6,7.2,2);
 for(const {node,matrix} of all){
  assert.equal(node.geometry.boundingBox.clone().applyMatrix4(matrix).intersectsBox(clear),false);
  assert.equal(node.material.transparent,false);assert.equal(node.material.emissive?.getHex()??0,0);
 }
 root.traverse(node=>{assert.ok(!node.isLight);assert.ok(!node.userData.collider);assert.ok(!node.userData.mapMotion);});
 const colors=new Set(all.map(({node})=>node.material.color.getHex()));
 for(const color of [0xb39a7f,0x90a8a4,0xd9d4c7,0x899692])assert.ok(colors.has(color));
 art.release(root);art.dispose();
});

 test('warehouse differs from prior chapters and legacy scenery while other chapter adapters stay intact',()=>{
 const art=createMapArt(),root=warehouse(art),signature=fingerprint(root);
 for(const build of [garden,forest,a=>buildEnvironment(a,3)]){
  const other=build(art);assert.notDeepEqual(signature,fingerprint(other));art.release(other);
 }
 const repeated=warehouse(art);assert.deepEqual(signature,fingerprint(repeated));art.release(repeated);
 for(const [adapter,expected] of [[garden,buildGardenScenery],[forest,buildForestScenery],[kingdom,a=>buildEnvironment(a,5)]]){
  const actual=adapter(art),baseline=expected(art);assert.deepEqual(fingerprint(actual),fingerprint(baseline));art.release(actual);art.release(baseline);
 }
 art.release(root);art.dispose();
});

 test('warehouse rebuilds share caches while release frees only per-scene instance buffers',()=>{
 const art=createMapArt(),first=warehouse(art),geometries=new Set(),materials=new Set();
 first.traverse(n=>{if(n.isMesh){geometries.add(n.geometry);materials.add(n.material);}});
 let wrappers=0,goneGeometry=0,goneMaterial=0;
 first.traverse(n=>{if(n.isInstancedMesh)n.addEventListener('dispose',()=>wrappers++);});
 for(const g of geometries)g.addEventListener('dispose',()=>goneGeometry++);
 for(const m of materials)m.addEventListener('dispose',()=>goneMaterial++);
 art.release(first);assert.equal(wrappers,first.children.length);assert.equal(goneGeometry,0);assert.equal(goneMaterial,0);
 const second=warehouse(art);
 second.traverse(n=>{if(n.isMesh){assert.ok(geometries.has(n.geometry));assert.ok(materials.has(n.material));}});
 art.release(second);art.dispose();assert.equal(goneGeometry,geometries.size);assert.equal(goneMaterial,materials.size);
});
