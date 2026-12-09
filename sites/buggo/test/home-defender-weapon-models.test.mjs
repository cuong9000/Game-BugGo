import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createWeaponModels,WEAPON_MODEL_TYPES,weaponIconPath} from '../public/home-defender/weapon-models.js';
import {weaponVisual} from '../public/home-defender/weapon-visual-config.js';

test('all weapon models use real 3D parts with line-only Basic and level accents',()=>{
 const factory=createWeaponModels();
 for(const type of WEAPON_MODEL_TYPES)for(let level=1;level<=5;level++){
  const root=factory.create(type,level),parts=[];root.traverse(node=>{if(node.isMesh||node.isLineSegments)parts.push(node);});
  assert.ok(parts.length>=6,type);assert.equal(root.userData.weaponType,type);assert.equal(root.userData.visualLevel,level);
  if(level===1){assert.ok(parts.every(node=>node.isLineSegments));assert.ok(parts.every(node=>node.material.color.getHex()===0));}
  else{assert.ok(parts.every(node=>node.isMesh));assert.ok(parts.some(node=>node.material.color.getHex()===weaponVisual(level).webglColor));}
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
