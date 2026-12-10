import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Matrix4} from '../public/house/vendor.js';
import {createMapArt} from '../public/spider/map-art.js';
import forest from '../public/spider/environments/forest.js';
import garden from '../public/spider/environments/garden.js';
import kingdom from '../public/spider/environments/kingdom.js';
import {buildEnvironment} from '../public/spider/game-environment.js';

function instances(root){
 const out=[];root.updateMatrixWorld(true);
 root.traverse(node=>{if(!node.isMesh)return;node.geometry.computeBoundingBox();if(node.isInstancedMesh){for(let i=0;i<node.count;i++){const matrix=new Matrix4();node.getMatrixAt(i,matrix);out.push({node,matrix:new Matrix4().multiplyMatrices(node.matrixWorld,matrix)});}}else out.push({node,matrix:node.matrixWorld.clone()});});return out;
}
const fingerprint=root=>instances(root).map(({node,matrix})=>({vertices:Array.from(node.geometry.attributes.position.array),color:node.material.color?.getHex(),matrix:matrix.elements}));

test('forest scenery is batched real 3D with a clear central gameplay plane',()=>{
 const art=createMapArt(),root=forest(art),all=instances(root);
 assert.equal(root.name,'spider-mushroom-forest');assert.equal(root.userData.chapter,2);assert.ok(all.length>100&&all.length<240);
 assert.ok(root.children.filter(n=>n.isMesh).length<35);
 const clear=new Box3();clear.min.set(-3.6,.6,-.7);clear.max.set(3.6,7.2,2);
 for(const {node,matrix}of all){assert.equal(node.geometry.boundingBox.clone().applyMatrix4(matrix).intersectsBox(clear),false);assert.equal(node.material.transparent,false);assert.ok(!node.userData.collider);assert.ok(!node.userData.mapMotion);}
 art.release(root);art.dispose();
});

test('forest is visually distinct from the garden and original forest while chapter5 stays unchanged',()=>{
 const a=createMapArt(),b=createMapArt(),c=createMapArt(),next=forest(a),old=buildEnvironment(b,2),green=garden(c);
 assert.notDeepEqual(fingerprint(next),fingerprint(old));assert.notDeepEqual(fingerprint(next),fingerprint(green));
 a.release(next);b.release(old);c.release(green);a.dispose();b.dispose();c.dispose();
 for(const build of [kingdom]){const actualArt=createMapArt(),baseArt=createMapArt(),actual=build(actualArt),base=buildEnvironment(baseArt,5);assert.deepEqual(fingerprint(actual),fingerprint(base));actualArt.release(actual);baseArt.release(base);actualArt.dispose();baseArt.dispose();}
});

test('forest rebuilding shares caches and releases owned instance buffers without disposing shared resources',()=>{
 const art=createMapArt(),first=forest(art),geometries=new Set(),materials=new Set();first.traverse(n=>{if(n.isMesh){geometries.add(n.geometry);materials.add(n.material);}});
 let wrappers=0,goneGeometry=0,goneMaterial=0;first.traverse(n=>{if(n.isInstancedMesh)n.addEventListener('dispose',()=>wrappers++);});for(const g of geometries)g.addEventListener('dispose',()=>goneGeometry++);for(const m of materials)m.addEventListener('dispose',()=>goneMaterial++);
 art.release(first);assert.ok(wrappers>0);assert.equal(goneGeometry,0);assert.equal(goneMaterial,0);
 const second=forest(art);second.traverse(n=>{if(n.isMesh){assert.ok(geometries.has(n.geometry));assert.ok(materials.has(n.material));}});art.release(second);art.dispose();assert.equal(goneGeometry,geometries.size);assert.equal(goneMaterial,materials.size);
});
