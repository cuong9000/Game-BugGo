import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {MECHANICS_SANDBOX} from '../public/spider/sandbox-levels.js';
import {validateLevel,normalizeLegacyLevel} from '../public/spider/level-schema.js';
import {replaySolution,SpiderSimulation} from '../public/spider/physics.js';

test('twenty separate sandbox samples have real three-star witness traces, deterministic reset and JSON roundtrip',()=>{
 assert.equal(MECHANICS_SANDBOX.length,20);assert.equal(new Set(MECHANICS_SANDBOX.map(s=>s.sandboxId)).size,20);
 for(const sample of MECHANICS_SANDBOX){const spec=sample.spec;assert.equal(validateLevel(spec),true);const a=replaySolution(spec).game,b=replaySolution(normalizeLegacyLevel(JSON.parse(JSON.stringify(spec)))).game;
  assert.equal(a.state,'won',sample.sandboxId);assert.equal(a.result.stars,3,sample.sandboxId);assert.ok(a.time<20);
  assert.deepEqual([a.tick,a.trace,a.bodies,a.objects,a.result,a.events],[b.tick,b.trace,b.bodies,b.objects,b.result,b.events]);
  a.restart();const c=replaySolution(spec).game;assert.deepEqual(c.trace,b.trace);assert.equal(a.tick,0);assert.equal(a.remaining,20);
 }
});
test('portal combination actually teleports and applies wind, while electrical cycles emit warning before active',()=>{
 const game=replaySolution(MECHANICS_SANDBOX.find(s=>s.sandboxId==='combined').spec).game;
 assert.ok(game.events.some(e=>e.type==='teleport'));assert.ok(game.events.some(e=>e.type==='wind'));
 const electric=replaySolution(MECHANICS_SANDBOX.find(s=>s.sandboxId==='electric').spec).game;
 const warning=electric.events.findIndex(e=>e.type==='electricWarning'),active=electric.events.findIndex(e=>e.type==='electricActive');assert.ok(warning>=0&&active>warning);
});
test('new mechanism schema rejects broken portal/cycle/window data rather than silently changing behavior',()=>{
 const portal=MECHANICS_SANDBOX.find(s=>s.sandboxId==='portal').spec,electric=MECHANICS_SANDBOX.find(s=>s.sandboxId==='electric').spec;
 for(const mutate of [s=>s.objects[0].pair='missing',s=>s.objects[0].pair=s.objects[0].id,s=>s.objects[0].cooldownSeconds=0,s=>s.objects[0].exitOffset=[Infinity,0],s=>s.objects[0].velocityRotation=7]){const spec=structuredClone(portal);mutate(spec);assert.throws(()=>validateLevel(spec));}
 for(const mutate of [s=>s.objects[0].period=0,s=>s.objects[0].activeSeconds=2,s=>s.objects[0].warningSeconds=0,s=>s.objects[0].phase=NaN]){const spec=structuredClone(electric);mutate(spec);assert.throws(()=>validateLevel(spec));}
 for(const windows of [[{index:3,from:0,until:2}],[{index:0,from:2,until:1}],[{index:0,until:2},{index:0,until:3}]]){const spec=structuredClone(portal);spec.starWindows=windows;assert.throws(()=>validateLevel(spec));}
});
test('sandbox remains outside campaign catalog and server historical score validator',async()=>{
 const catalog=await readFile(new URL('../public/spider/adventure-catalog.js',import.meta.url),'utf8'),server=await readFile(new URL('../server.mjs',import.meta.url),'utf8');
 assert.ok(!catalog.includes('sandbox'));assert.ok(!server.includes('sandbox'));assert.match(server,/spider\/legacy-v1\/engine\.js/);
});
test('timed star omitted from defaults to zero and new actor collider geometry is explicit',()=>{
 const spec=structuredClone(MECHANICS_SANDBOX.find(s=>s.sandboxId==='timed-stars').spec);spec.starWindows=[{index:0,until:4}];const game=new SpiderSimulation(spec);assert.equal(game.stars[0].visible,true);game.start();game.step();assert.equal(game.stars[0].visible,true);
 for(const id of ['portal','bee']){const spec=structuredClone(MECHANICS_SANDBOX.find(s=>s.sandboxId===id).spec);delete spec.objects[0].radius;assert.throws(()=>validateLevel(spec));}
 for(const id of ['spikes','electric']){const spec=structuredClone(MECHANICS_SANDBOX.find(s=>s.sandboxId===id).spec);delete spec.objects[0].w;assert.throws(()=>validateLevel(spec));}
});
test('electric schema rejects sub-tick telegraphs and cycles with no safe start',()=>{
 const source=MECHANICS_SANDBOX.find(s=>s.sandboxId==='electric').spec;
 for(const timing of [{period:.01,warningSeconds:.001,activeSeconds:.004},{period:1,warningSeconds:.099,activeSeconds:.2},{period:1,warningSeconds:.2,activeSeconds:.001},{period:.4,warningSeconds:.2,activeSeconds:.2}]){
  const spec=structuredClone(source);Object.assign(spec.objects[0],timing);assert.throws(()=>validateLevel(spec));assert.throws(()=>new SpiderSimulation(spec));
 }
 const spec=structuredClone(source);Object.assign(spec.objects[0],{period:.2,warningSeconds:.1,activeSeconds:.05,position:[0,4.5]});const game=new SpiderSimulation(spec);game.start();while(game.state==='playing'&&game.tick<20)game.step();const warn=game.events.findIndex(e=>e.type==='electricWarning'),active=game.events.findIndex(e=>e.type==='electricActive');assert.ok(warn>=0&&active>warn);assert.equal(game.lossReason,'hazard');
});
