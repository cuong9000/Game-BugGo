import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader,Vector3} from '../public/house/vendor.js';
import {createHuntGecko,createHuntInsect} from '../public/house/hunt-models.js';
import {paintIntroCard} from '../public/house/arena-intro.js';

function meshes(root){
  const nodes=[];
  root.traverse(node=>{if(node.isMesh)nodes.push(node);});
  return nodes;
}

const data=await readFile(new URL('../public/assets/house/gecko-evolution.glb',import.meta.url));
const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
function hunter(){return createHuntGecko(scene.clone());}
function joints(root,tag){
  const nodes=[];
  root.traverse(node=>{if(node.userData.motion===tag)nodes.push(node);});
  return nodes;
}

test('house gecko keeps its green skin, gains natural markings and resets the same rig',()=>{
  const {body,head,pose}=hunter();
  const parts=meshes(body);
  const marks=joints(body,'evo-mark');
  const skin=parts.find(p=>p.material.color.getHex()===0x7dc52e).material;
  assert.ok(skin.roughness<.4);
  let prior=0,first;
  for(let level=1;level<=10;level++){
    pose(level);
    assert.ok(head.position.y>prior);
    prior=head.position.y;
    first??=marks.filter(m=>m.visible).length;
    assert.equal(skin.color.getHex(),0x7dc52e);
    assert.ok(joints(body,'evo-fin').every(fin=>!fin.visible));
    assert.ok(!joints(body,'evo-regalia')[0].visible);
  }
  assert.ok(marks.filter(m=>m.visible).length>first);
  pose(1);
  assert.equal(marks.filter(m=>m.visible).length,first);
  assert.deepEqual(meshes(body).map(p=>p.uuid),parts.map(p=>p.uuid));
  for(const part of parts){
    assert.ok(part.geometry.index.count>0);
    for(const attr of Object.values(part.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  }
});

test('mouth tracks head and jaw while tail, gaze and eyelids move independently',()=>{
  const {body,head,mouth,pose,animate}=hunter();
  pose(7.35);
  const tail=joints(body,'gecko-tail')[0];
  animate(0,0,0,0,0);
  const start=mouth.getWorldPosition(new Vector3()),angle=tail.rotation.y;
  animate(.73,1,1,-.5,.34);
  assert.ok(mouth.getWorldPosition(new Vector3()).y<start.y);
  assert.notEqual(angle,tail.rotation.y);
  assert.ok(joints(head,'blink')[0].scale.y<.1);
  assert.ok(joints(head,'gecko-gaze')[0].rotation.y<0);
  const beforeTurn=mouth.getWorldPosition(new Vector3());
  head.rotation.y+=.24;
  assert.ok(mouth.getWorldPosition(new Vector3()).x>beforeTurn.x);
});

test('insect pools share geometry and retain independent wing transforms',()=>{
  for(const kind of ['normal','rare','bee','boss']){
    const template=createHuntInsect(kind),clone=template.clone();
    assert.equal(meshes(clone).length,3);
    const wings=clone.children.filter(n=>n.userData.motion==='fly-wing');
    assert.deepEqual(wings.map(w=>w.userData.direction),[-1,1]);
    assert.equal(wings[0].geometry,template.getObjectByName('wing').geometry);
    const original=template.getObjectByName('wing').rotation.x,rest=wings[1].rotation.x;
    wings[0].rotation.x=.31;
    assert.equal(template.getObjectByName('wing').rotation.x,original);
    assert.equal(wings[1].rotation.x,rest);
  }
});

test('intro tongue starts at the responsive card centre and retracts to the mouth',()=>{
  const card={style:{}},viewport={width:1440,height:900},mouth={x:975,y:491};
  const layout={centerX:374,centerY:441};
  assert.deepEqual(paintIntroCard(card,viewport,mouth,0,layout),{x:374,y:441,pull:0});
  assert.deepEqual(paintIntroCard(card,viewport,mouth,1,layout),{...mouth,pull:1});
  assert.equal(card.style.opacity,0);
});

test('greeting raises one hand and resets cleanly when hunting starts',()=>{
  const {body,pose,animate,mouth}=hunter();
  pose(1);
  const [left,right]=joints(body,'evo-arm');
  const tail=joints(body,'gecko-tail')[0];
  const sample=()=>[left.rotation.z,right.rotation.z,tail.rotation.y];
  animate(.6,.26,0,0,0);
  const resting=sample(),anchor=mouth.getWorldPosition(new Vector3());
  animate(.6,.26,0,0,0,1);
  assert.equal(left.rotation.z,resting[0]);
  assert.ok(right.rotation.z>resting[1]+.25);
  assert.notEqual(tail.rotation.y,resting[2]);
  assert.deepEqual(mouth.getWorldPosition(new Vector3()),anchor);
  animate(.6,.26,0,0,0);
  assert.deepEqual(sample(),resting);
});

test('curved lips and jaw keep finite surface normals and a visible tongue anchor',()=>{
  const {body,pose,animate,mouth}=hunter();
  for(const name of ['arena-smile','arena-jaw']){
    const {position,normal}=meshes(joints(body,name)[0])[0].geometry.attributes;
    assert.equal(position.count,normal.count);
    assert.ok(normal.array.every(Number.isFinite));
  }
  for(const stage of [1,5.5,10]){
    pose(stage);
    animate(0,.26,0,0,0);
    const idle=mouth.getWorldPosition(new Vector3());
    animate(0,1,0,0,0);
    const open=mouth.getWorldPosition(new Vector3());
    assert.ok(open.y<idle.y&&Math.abs(open.z-idle.z)<.01);
    assert.ok(open.z>joints(body,'arena-jaw')[0].getWorldPosition(new Vector3()).z);
  }
});
