import test from 'node:test';
import {preLoadingArtSource} from '../test-support/pre-loading-art-source.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/legacy-v2/levels.js';
import {SpiderSimulation,replaySolution,validateLevel} from '../public/spider/physics.js';
import {SPIDER_LEVELS as historical} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
const forest=SPIDER_LEVELS.slice(10,20);
const evidence=JSON.parse(await readFile(new URL('../reports/spider-task-06/forest-design.json',import.meta.url)));
const clone=structuredClone;
function run(game,actions,inspect=()=>{}){while(game.state==='playing'&&game.tick<1200){for(const a of actions)if(a.tick===game.tick)assert.equal(game[a.kind](a.id),true,`${game.level}: rejected ${a.kind}:${a.id}`);inspect(game);game.step();}return game;}
const fingerprint=g=>clone(Object.fromEntries(['state','tick','cuts','events','trace','result','lossReason','gravity','captureOrder','bodies','ropes','objects','stars','targets'].map(k=>[k,g[k]])));
function altered(spec,change){const copy=clone(spec);delete copy.solution.durationTicks;delete copy.solution.verifiedStars;change(copy);return replaySolution(copy).game;}
const without=(spec,id)=>altered(spec,c=>{c.objects=c.objects.filter(o=>o.id!==id);c.solution.actions=c.solution.actions.filter(a=>!(a.kind==='pop'&&a.id===id));});

test('Forest 11–20 are ten distinct valid 20-second puzzles with actual three-star references',()=>{
 assert.equal(forest.length,10);assert.equal(new Set(forest.map(s=>JSON.stringify([s.bodies,s.ropes,s.objects,s.targets]))).size,10);
 for(const s of forest){assert.equal(validateLevel(s),true);assert.equal(s.contentVersion,'forest-v2');assert.equal(s.chapter,2);assert.equal(s.roundSeconds,20);assert.equal(s.stars.length,3);assert.ok(s.ropes.length>=2&&s.ropes.length<=4);assert.ok(s.solution.actions.length>=2&&s.solution.actions.length<=4);assert.ok(s.objects.length>=1&&s.objects.length<=3);
 const g=replaySolution(s).game;assert.equal(g.state,'won',`level ${s.id}`);assert.equal(g.result.stars,3);assert.equal(g.tick,s.solution.durationTicks);assert.ok(g.time<20);assert.deepEqual(g.trace,s.solution.actions.map(({tick,kind,id})=>({tick,kind,id})));for(const expected of s.solution.expectedEvents)assert.ok(g.events.some(e=>`${e.type}:${e.id}`===expected),`${s.id}: ${expected}`);
 }
});

test('Forest actual restart clears all mutable state and reproduces every final state',()=>{
 for(const s of forest){const g=new SpiderSimulation(s);g.start();run(g,s.solution.actions);const expected=fingerprint(g);g.restart();assert.equal(g.remaining,20);assert.equal(g.tick,0);assert.equal(g.cuts,0);assert.equal(g.result,null);assert.deepEqual(g.trace,[]);assert.deepEqual(g.events,[]);const fresh=new SpiderSimulation(s);fresh.start();assert.deepEqual(fingerprint(g),fingerprint(fresh));run(g,s.solution.actions);assert.deepEqual(fingerprint(g),expected,`restart level ${s.id}`);}
});

test('all Forest references tolerate ±6 ticks on their final action with three stars',()=>{
 for(const s of forest)for(const delta of [-6,6]){const g=altered(s,c=>{const a=c.solution.actions;a.at(-1).tick=Math.max(a.at(-2)?.tick??0,a.at(-1).tick+delta);});assert.equal(g.state,'won',`${s.id} delta ${delta}`);assert.equal(g.result.stars,3,`${s.id} delta ${delta}`);}
});

test('Forest design mechanics physically act; adverse routes hit leaves/spikes and finale needs its mechanisms',()=>{
 const spec=id=>forest[id-11];
 for(const [id,objects]of [[11,['m1']],[12,['m1','m2']],[13,['crosswind']],[15,['bubble']],[17,['moving-cap']],[20,['bubble','fan','m1']]])for(const object of objects)assert.notEqual(without(spec(id),object).result?.stars,3,`${id}: removing ${object}`);
 const early=id=>altered(spec(id),c=>c.solution.actions.forEach(a=>a.tick=0));
 assert.equal(early(16).lossReason,'hazard');assert.ok(early(18).events.some(e=>e.type==='platform'&&e.id==='left-leaf'));assert.notEqual(early(18).result?.stars,3);
 const [left,right]=spec(18).objects;const gap=right.position[0]-right.w/2-(left.position[0]+left.w/2);assert.ok(gap>.28&&gap<1,'finite traversable leaf gap');
 const moving=spec(17).objects.find(o=>o.type==='MovingMushroom');assert.ok(moving.motion.x!==0);const moved=replaySolution(spec(17)).game.objects.find(o=>o.id===moving.id);assert.notEqual(moved.x,moving.position[0]);
 for(const id of [14,19]){const signs=new Set(),g=new SpiderSimulation(spec(id));g.start();run(g,spec(id).solution.actions,state=>{let force=0;for(const o of state.objects)if(o.active&&o.type==='WindFan'&&Math.abs(state.x-o.x)<o.w/2&&Math.abs(state.y-o.y)<o.h/2)force+=o.force[0];if(Math.abs(force)>.01)signs.add(Math.sign(force));});assert.deepEqual(signs,new Set([1,-1]),`${id}: actual net force reverses`);}
 // Level19 teaches opposite forces; each affects motion, without being required for capture.
 const reference=replaySolution(spec(19)).game;
 for(const id of ['rightward','leftward']){const removed=without(spec(19),id);assert.equal(removed.state,'won');assert.equal(removed.result.stars,3);assert.notDeepEqual([removed.x,removed.vx],[reference.x,reference.vx],`19: removing ${id} changes motion`);assert.ok(!removed.events.some(e=>e.type==='wind'&&e.id===id));}
});

test('Forest13-14 tolerate initial delays 0-16 and every final offset from -6 to +6',()=>{
 for(const s of forest.filter(s=>[13,14].includes(s.id)))for(let delay=0;delay<=16;delay++)for(let delta=-6;delta<=6;delta++){
  const actions=clone(s.solution.actions);for(const a of actions)a.tick+=delay;actions.at(-1).tick+=delta;
  const g=new SpiderSimulation(s);g.start();const signs=new Set();run(g,actions,state=>{let force=0;for(const o of state.objects)if(o.active&&o.type==='WindFan'&&Math.abs(state.x-o.x)<o.w/2&&Math.abs(state.y-o.y)<o.h/2)force+=o.force[0];if(Math.abs(force)>.01)signs.add(Math.sign(force));});
  const label=`${s.id} delay ${delay} final offset ${delta}`;
  assert.equal(g.state,'won',label);assert.equal(g.result.stars,3,label);assert.ok(g.time<20,label);assert.deepEqual(g.trace,actions.map(({tick,kind,id})=>({tick,kind,id})),label);
  for(const event of s.solution.expectedEvents)assert.ok(g.events.some(e=>`${e.type}:${e.id}`===event),`${label}: ${event}`);
  if(s.id===14)assert.deepEqual(signs,new Set([1,-1]),`${label}: actual net force reverses`);
 }
});

test('Forest19 accepts native initial input delays 0-12 and final-action offsets +/-6 with three stars',()=>{
 const s=forest.find(s=>s.id===19);
 for(let delay=0;delay<=12;delay++)for(const delta of [-6,0,6]){
  const actions=clone(s.solution.actions);for(const a of actions)a.tick+=delay;actions.at(-1).tick+=delta;
  const g=new SpiderSimulation(s);g.start();run(g,actions);
  const label=`19 delay ${delay} final offset ${delta}`;
  assert.equal(g.state,'won',label);assert.equal(g.result.stars,3,label);assert.ok(g.time<20,label);assert.deepEqual(g.trace,actions.map(({tick,kind,id})=>({tick,kind,id})),label);
  for(const id of ['rightward','leftward'])assert.ok(g.events.some(e=>e.type==='wind'&&e.id===id),`${label}: ${id} acts`);
 }
});

test('Forest20 tolerates native delay 0-8 and independent +/-6 input jitter while using all mechanics',()=>{
 const s=forest.find(s=>s.id===20);
 for(let delay=0;delay<=8;delay++)for(const first of [-6,6])for(const second of [-6,6])for(const third of [-6,6]){
  const offsets=[first,second,third],actions=s.solution.actions.map((a,i)=>({...a,tick:Math.max(0,a.tick+delay+offsets[i])}));
  const g=new SpiderSimulation(s);g.start();run(g,actions);
  const label=`20 delay ${delay} jitter ${offsets}`;
  assert.equal(g.state,'won',label);assert.equal(g.result.stars,3,label);assert.ok(g.time<20,label);assert.deepEqual(g.trace,actions.map(({tick,kind,id})=>({tick,kind,id})),label);
  for(const event of ['bubble:bubble','pop:bubble','wind:fan','bounce:m1'])assert.ok(g.events.some(e=>`${e.type}:${e.id}`===event),`${label}: ${event}`);
 }
});

test('Forest evidence matches source, actual trace/timestamps, timing and removal probes',()=>{
 assert.equal(evidence.length,10);
 for(const s of forest){const entry=evidence.find(e=>e.id===s.id);assert.ok(entry);const {schemaVersion,timeLimit,winCondition,failConditions,...raw}=s;assert.deepEqual(entry.initialState,raw);const g=replaySolution(s).game;assert.deepEqual(entry.inputs.map(({seconds,...a})=>a),g.trace);for(const a of entry.inputs)assert.equal(a.seconds,a.tick/60);assert.equal(entry.ticks,g.tick);assert.equal(entry.elapsed,g.time);assert.equal(entry.stars,g.result.stars);assert.equal(entry.resetVerified,true);
 for(const probe of entry.probes){const copy=clone(s);if(probe.label.startsWith('without-'))copy.objects=copy.objects.filter(o=>o.id!==probe.label.slice(8));copy.solution={actions:probe.inputs};const actual=replaySolution(copy).game;assert.equal(probe.outcome,actual.state,`${s.id} ${probe.label}`);assert.equal(probe.stars,actual.result?.stars??0);assert.equal(probe.loss,actual.lossReason);assert.deepEqual(probe.events,actual.events);}
 for(const timing of entry.timing){const actual=altered(s,c=>{const a=c.solution.actions;a.at(-1).tick=Math.max(a.at(-2)?.tick??0,a.at(-1).tick+timing.delta);});assert.equal(timing.outcome,actual.state);assert.equal(timing.stars,actual.result?.stars??0);}
 }
});

test('Task06 baseline protects approved Garden/scenery and continuity modules; unrevised chapter5 unchanged',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../reports/spider-task-06/baseline.json',import.meta.url)));
 assert.ok(Object.keys(baseline.files).length>=15);
 // Later authorized global exit-saving changes server/ranking; dedicated API/SQL tests cover it.
 for(const [path,{sha256}]of Object.entries(baseline.files)){if(['server.mjs','spider-leaderboard.mjs'].includes(path))continue;const actual=createHash('sha256').update(preLoadingArtSource(path,await readFile(new URL('../'+path,import.meta.url),'utf8'))).digest('hex');assert.equal(actual,sha256,path);}
 for(const s of SPIDER_LEVELS.slice(40)){const {schemaVersion,timeLimit,winCondition,failConditions,...raw}=s;assert.deepEqual(raw,historical[s.id-1],`unrevised level ${s.id}`);assert.equal(replaySolution(s).game.result.stars,3);}
});
