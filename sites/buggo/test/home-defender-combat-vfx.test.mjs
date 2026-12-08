import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {CombatVFX} from '../public/home-defender/combat-vfx.js';

test('combat VFX pool is bounded, pauses, expires and releases owned resources',()=>{
 const root=new Group(),vfx=new CombatVFX(root);
 for(let i=0;i<300;i++)vfx.event({type:'damage',x:1,z:2,critical:true,lethal:true,source:'electric'});
 assert.equal(vfx.pool.length,160);assert.ok(vfx.pool.every(p=>Number.isFinite(p.ttl)));
 const ttl=vfx.pool[0].ttl;vfx.update(0);assert.equal(vfx.pool[0].ttl,ttl);
 for(let i=0;i<100;i++)vfx.update(.016);
 assert.ok(vfx.pool.every(p=>p.ttl===0));assert.ok(vfx.rings.every(r=>!r.mesh.visible));
 vfx.event({type:'damage',x:1,z:2,source:'spray'});vfx.reset();assert.ok(vfx.pool.every(p=>p.ttl===0));
 vfx.dispose();assert.equal(root.children.length,0);
});
test('adaptive VFX quality reduces particles without changing event payloads',()=>{
 const root=new Group(),vfx=new CombatVFX(root);for(let i=0;i<150;i++)vfx.sampleFrame(.035);assert.equal(vfx.quality,'low');
 const e=Object.freeze({type:'damage',x:0,z:1,value:25,critical:true,source:'pet'});vfx.event(e);assert.equal(e.value,25);assert.ok(vfx.pool.filter(p=>p.ttl>0).length<=5);vfx.dispose();
});
