import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../public/house/vendor.js';
import {createGameplayObjects} from '../public/spider/game-objects.js';
import {SpiderSimulation} from '../public/spider/physics.js';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/levels.js';
await loadAllChapters();
const actor=(art,id)=>[...art.pool.values()].find(a=>a.config.id===id);

test('warehouse rotor displays its complete rectangular collider and follows actual simulation angle',()=>{
 const root=new Group(),art=createGameplayObjects(root),g=new SpiderSimulation(SPIDER_LEVELS[24]);g.start();art.reset(g);
 for(let i=0;i<37;i++)g.step();art.update(g,g.time,true);
 for(const state of g.objects.filter(o=>o.type==='RotatingGear')){
  const a=actor(art,state.id);assert.equal(a.config.visualStyle,'warehouse-rotor');assert.ok(a.refs.rotorBar);
  assert.equal(a.collider.w,state.w);assert.equal(a.collider.h,state.h);assert.equal(a.node.rotation.z,state.angle);
  a.refs.rotorBar.geometry.computeBoundingBox();const box=a.refs.rotorBar.geometry.boundingBox.clone();box.min.multiply(a.refs.rotorBar.scale);box.max.multiply(a.refs.rotorBar.scale);
  assert.ok(Math.abs(box.max.x-box.min.x-state.w)<1e-6);assert.ok(Math.abs(box.max.y-box.min.y-state.h)<1e-6);
  const oldGeometry=a.refs.rotorBar.geometry;for(let i=0;i<20;i++)art.update(g,i/60,false);assert.equal(a.refs.rotorBar.geometry,oldGeometry);
 }
 art.dispose();assert.equal(root.children.length,0);
});

test('unflagged gears retain the existing disc model; scoped rotor metadata never leaks across resets',()=>{
 const root=new Group(),art=createGameplayObjects(root),spec=structuredClone(SPIDER_LEVELS[24]);for(const o of spec.objects)delete o.visualStyle;
 const ordinary=new SpiderSimulation(spec);art.reset(ordinary);art.update(ordinary,0,true);
 const gear=ordinary.objects.find(o=>o.type==='RotatingGear'),a=actor(art,gear.id);assert.ok(!a.refs.rotorBar);assert.equal(a.node.children.length,12);
 const fingerprint=node=>node.children.map(m=>({vertices:Array.from(m.geometry.attributes.position.array),color:m.material.color.getHex(),position:m.position.toArray(),rotation:m.rotation.toArray(),scale:m.scale.toArray()}));
 const expected=fingerprint(a.node);art.reset(new SpiderSimulation(SPIDER_LEVELS[24]));assert.ok(actor(art,gear.id).refs.rotorBar);art.reset(ordinary);art.update(ordinary,0,true);assert.deepEqual(fingerprint(actor(art,gear.id).node),expected);art.dispose();assert.equal(root.children.length,0);
});
