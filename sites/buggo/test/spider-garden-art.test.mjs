import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Matrix4} from '../public/house/vendor.js';
import {createMapArt} from '../public/spider/map-art.js';
import garden from '../public/spider/environments/garden.js';
import kingdom from '../public/spider/environments/kingdom.js';
import {buildEnvironment} from '../public/spider/game-environment.js';

function instances(root){
 const result=[];root.updateMatrixWorld(true);
 root.traverse(node=>{if(!node.isMesh)return;node.geometry.computeBoundingBox();if(node.isInstancedMesh){for(let i=0;i<node.count;i++){const matrix=new Matrix4();node.getMatrixAt(i,matrix);result.push({node,matrix:new Matrix4().multiplyMatrices(node.matrixWorld,matrix)});}}else result.push({node,matrix:node.matrixWorld.clone()});});
 return result;
}
function fingerprint(root){return instances(root).map(({node,matrix})=>({geometry:Array.from(node.geometry.attributes.position.array),color:node.material.color?.getHex(),matrix:matrix.elements}));}

test('green garden uses bounded batched 3D scenery with a clear central puzzle plane',()=>{
 const art=createMapArt(),root=garden(art),all=instances(root);
 assert.equal(root.name,'spider-green-garden');assert.equal(root.userData.chapter,1);assert.ok(all.length>100&&all.length<260);
 assert.ok(root.children.filter(n=>n.isMesh).length<35,'shared shapes/materials are batched');
 const clear=new Box3();clear.min.set(-3.6,.6,-.7);clear.max.set(3.6,7.2,2);
 for(const {node,matrix}of all){const box=node.geometry.boundingBox.clone().applyMatrix4(matrix);assert.equal(box.intersectsBox(clear),false,'decor must stay behind/outside the central gesture area');assert.equal(node.material.transparent,false);assert.ok(!node.userData.collider);}
 art.release(root);art.dispose();
});

test('approved chapter-one framing is distinct while unrevised chapter five retains its existing layout',()=>{
 const oldArt=createMapArt(),newArt=createMapArt(),old=buildEnvironment(oldArt,1),next=garden(newArt);
 assert.notDeepEqual(fingerprint(next),fingerprint(old));oldArt.release(old);newArt.release(next);oldArt.dispose();newArt.dispose();
 for(const build of [kingdom]){
  const a=createMapArt(),b=createMapArt(),actual=build(a),baseline=buildEnvironment(b,5);assert.deepEqual(fingerprint(actual),fingerprint(baseline));a.release(actual);b.release(baseline);a.dispose();b.dispose();
 }
});

test('garden rebuild reuses caller-owned geometry/material caches and releases only its own instance wrappers',()=>{
 const art=createMapArt(),first=garden(art),geometries=new Set(),materials=new Set();
 first.traverse(n=>{if(n.isMesh){geometries.add(n.geometry);materials.add(n.material);}});
 let wrappers=0,geometryDisposals=0,materialDisposals=0;
 first.traverse(n=>{if(n.isInstancedMesh)n.addEventListener('dispose',()=>wrappers++);});
 for(const g of geometries)g.addEventListener('dispose',()=>geometryDisposals++);for(const m of materials)m.addEventListener('dispose',()=>materialDisposals++);
 art.release(first);assert.ok(wrappers>0);assert.equal(geometryDisposals,0);assert.equal(materialDisposals,0);
 const second=garden(art);second.traverse(n=>{if(n.isMesh){assert.ok(geometries.has(n.geometry));assert.ok(materials.has(n.material));}});
 art.release(second);art.dispose();assert.equal(geometryDisposals,geometries.size);assert.equal(materialDisposals,materials.size);
});
