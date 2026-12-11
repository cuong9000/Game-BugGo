import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,DirectionalLight,Group,HemisphereLight,Matrix4,Mesh,PlaneGeometry,ShaderMaterial} from '../public/house/vendor.js';
import {createMapRenderSession} from '../public/house/map-render-session.js';
import {createMapArt} from '../public/spider/map-art.js';

function fixture(){
 let ratio=1.5,resizes=0;
 const renderer={domElement:{clientWidth:390,clientHeight:844},toneMappingExposure:1.01,shadowMap:{enabled:true,autoUpdate:false},
  getPixelRatio:()=>ratio,setPixelRatio:value=>{ratio=value;},info:{render:{calls:42,triangles:1000},memory:{geometries:8,textures:2}}};
 const scene={fog:{original:true},background:new Color(0x9ed0df)},hemi=new HemisphereLight(0xffead0,0xd6b0a2,1.16),sun=new DirectionalLight(0xffe3c2,2.58),fill={intensity:.76},rim={intensity:1.15},focusLight={intensity:.25};
 sun.position.set(-6.7,12.8,12.2);sun.target.position.set(0,3.6,0);sun.shadow.mapSize.set(1024,1024);
 return {renderer,scene,hemi,sun,fill,rim,focusLight,syncSize:()=>{resizes++;},get resizes(){return resizes;}};
}
test('map rendering restores borrowed House lighting, fog, shadow camera and pixel ratio exactly once',()=>{
 const previous=globalThis.devicePixelRatio;globalThis.devicePixelRatio=2;
 try{
  const data=fixture(),fog=data.scene.fog,color=data.hemi.color.clone(),ground=data.hemi.groundColor.clone(),shadowCamera=data.sun.shadow.camera.clone();
  const session=createMapRenderSession(data);session.update(-40,0,1);
  assert.equal(data.renderer.shadowMap.enabled,false);assert.equal(data.renderer.getPixelRatio(),.85);assert.equal(data.sun.target.position.z,-46);
  let released=0;data.sun.shadow.map={dispose(){released++;}};
  session.dispose();session.dispose();
  assert.equal(data.scene.fog,fog);assert.ok(data.hemi.color.equals(color));assert.ok(data.hemi.groundColor.equals(ground));
  assert.equal(data.hemi.intensity,1.16);assert.equal(data.sun.intensity,2.58);assert.equal(data.fill.intensity,.76);assert.equal(data.rim.intensity,1.15);assert.equal(data.focusLight.intensity,.25);
  assert.equal(data.sun.shadow.camera.left,shadowCamera.left);assert.equal(data.sun.shadow.mapSize.x,1024);assert.equal(data.renderer.getPixelRatio(),1.5);
  assert.equal(data.renderer.toneMappingExposure,1.01);assert.equal(data.renderer.shadowMap.enabled,true);assert.equal(released,1);assert.equal(data.resizes,1);
 }finally{if(previous===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=previous;}
});
test('closing a map preserves an originally disabled shadow configuration',()=>{
 const previous=globalThis.devicePixelRatio;globalThis.devicePixelRatio=1;
 try{const data=fixture();data.renderer.shadowMap.enabled=false;const session=createMapRenderSession(data);session.update(0,2,1);assert.equal(data.renderer.shadowMap.enabled,true);session.dispose();assert.equal(data.renderer.shadowMap.enabled,false);}
 finally{if(previous===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=previous;}
});
test('racing tone mapping and close shadow extent restore the original renderer settings',()=>{const data=fixture();data.renderer.toneMapping=7;const previous=data.sun.shadow.camera.clone();const session=createMapRenderSession({...data,settings:{toneMapping:4,shadowExtent:4.5}});assert.equal(data.renderer.toneMapping,4);assert.equal(data.sun.shadow.camera.left,-4.5);session.dispose();assert.equal(data.renderer.toneMapping,7);assert.equal(data.sun.shadow.camera.left,previous.left);});
test('racing environment map is temporary and does not replace the House environment on return',()=>{const data=fixture(),original={house:true},race={race:true};data.scene.environment=original;data.scene.environmentIntensity=.7;const session=createMapRenderSession({...data,settings:{environment:race}});assert.equal(data.scene.environment,race);assert.equal(data.scene.environmentIntensity,.35);session.dispose();assert.equal(data.scene.environment,original);assert.equal(data.scene.environmentIntensity,.7);});

test('contact-shadow runner can opt out of shadow-map work without changing other callers',()=>{
 const previous=globalThis.devicePixelRatio;globalThis.devicePixelRatio=1;
 try{const data=fixture();let released=0;const houseMap={dispose(){released++;}};data.sun.shadow.map=houseMap;const session=createMapRenderSession({...data,settings:{shadows:false}});for(let i=0;i<20;i++)session.update(0,1,i);assert.equal(data.renderer.shadowMap.enabled,false);assert.equal(data.renderer.shadowMap.needsUpdate,false);assert.equal(data.sun.shadow.mapSize.x,1024);session.dispose();assert.equal(data.renderer.shadowMap.enabled,true);assert.equal(data.sun.shadow.map,houseMap);assert.equal(released,0);}
 finally{if(previous===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=previous;}
});
test('map instancing preserves local transforms and leaves custom shader transforms intact',()=>{
 const art=createMapArt(),root=new Group();root.position.set(3,0,1);root.rotation.y=.2;
 art.mesh(root,'box',0xff0000,2,.5,0);art.mesh(root,'box',0xff0000,-1,.5,0);
 const geometry=new PlaneGeometry(),material=new ShaderMaterial(),sky=new Mesh(geometry,material);sky.position.set(0,27,-70);root.add(sky);
 art.batch(root);const batch=root.children.find(node=>node.isInstancedMesh);assert.equal(batch.count,2);
 const matrix=new Matrix4();batch.getMatrixAt(0,matrix);assert.ok(Math.abs(matrix.elements[12]-2)<.00001);batch.getMatrixAt(1,matrix);assert.ok(Math.abs(matrix.elements[12]+1)<.00001);
 assert.equal(sky.parent,root);assert.equal(sky.position.y,27);assert.equal(sky.position.z,-70);
 art.release(root);art.dispose();geometry.dispose();material.dispose();
});
