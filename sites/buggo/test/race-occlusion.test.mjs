import {test} from 'node:test';import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial,PerspectiveCamera,InstancedMesh,Matrix4} from '../public/house/vendor.js';
import {createRaceOcclusion} from '../public/mouse/race-occlusion.js';
test('blocking regular and instanced kitchen props fade per-instance then restore without touching shared assets',()=>{
 const root=new Group(),geometry=new BoxGeometry(2,3,1),material=new MeshStandardMaterial(),regular=new Mesh(geometry,material),batch=new InstancedMesh(geometry,material,2),matrix=new Matrix4();regular.position.set(0,1.5,2);root.add(regular,batch);batch.setMatrixAt(0,matrix.makeTranslation(0,1.5,4));batch.setMatrixAt(1,matrix.makeTranslation(10,1.5,4));
 const fade=createRaceOcclusion(root),camera=new PerspectiveCamera();camera.position.set(0,.18+2*.12,6*.12);let count=0;for(let i=0;i<40;i++)count=fade.update(camera,{x:0,y:0,z:0},{x:0,y:0,z:-3},{x:0,y:0},1/60);assert.ok(count>=2);assert.ok(regular.geometry.attributes.buggoFade.array[0]<.15);assert.ok(batch.geometry.attributes.buggoFade.array[0]<.15);assert.equal(batch.geometry.attributes.buggoFade.array[1],1);
 const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <alphatest_fragment>'};regular.material.onBeforeCompile(shader);assert.match(shader.fragmentShader,/diffuseColor.a \*= vBuggoFade/);
 camera.position.x=3;for(let i=0;i<60;i++)fade.update(camera,{x:20,y:0,z:0},{x:20,y:0,z:-3},{x:0,y:0},1/60);assert.ok(regular.geometry.attributes.buggoFade.array[0]>.99);fade.dispose();assert.equal(regular.geometry,geometry);assert.equal(regular.material,material);assert.equal(batch.geometry,geometry);batch.dispose();geometry.dispose();material.dispose();
});
