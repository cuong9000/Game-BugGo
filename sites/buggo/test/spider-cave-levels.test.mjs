import test from 'node:test';
import {preLoadingArtSource} from '../test-support/pre-loading-art-source.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/legacy-v2/levels.js';
import {SpiderSimulation,validateLevel,replaySolution} from '../public/spider/physics.js';
import {SPIDER_LEVELS as historical} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
const levels=SPIDER_LEVELS.slice(30,40),clone=structuredClone,spec=id=>levels[id-31];
const evidence=JSON.parse(await readFile(new URL('../reports/spider-task-08/cave-design.json',import.meta.url)));
const raw=s=>{const {schemaVersion,timeLimit,winCondition,failConditions,...data}=s;return data;};
function finish(g,actions,inspect=()=>{}){while(g.state==='playing'&&g.tick<1200){for(const a of actions)if(a.tick===g.tick)assert.equal(g[a.kind](a.id),true,`${g.level} rejected ${a.id} at ${a.tick}`);inspect(g);g.step();}return g;}
function run(s,actions=s.solution.actions,inspect=()=>{}){const g=new SpiderSimulation(s);g.start();return finish(g,actions,inspect);}
const fingerprint=g=>clone(Object.fromEntries(['state','tick','cuts','events','trace','result','lossReason','gravity','captureOrder','bodies','ropes','objects','stars','targets'].map(k=>[k,g[k]])));
function win(g,label){assert.equal(g.state,'won',label);assert.equal(g.result.stars,3,label);assert.ok(g.time<20,label);}
function required(g,s,label){for(const e of s.solution.expectedEvents)assert.ok(g.events.some(a=>a.type+':'+a.id===e),`${label} ${e}`);}
function changed(s,mutate,actions=s.solution.actions){const c=clone(s);mutate(c);return run(c,actions);}
const shift=(actions,delay,jitter)=>actions.map((a,i)=>({...a,tick:Math.max(i?actions[i-1].tick+delay:0,a.tick+delay+(i===actions.length-1?jitter:0))}));
function probe(s,p){const c=clone(s);switch(p.label){case 'remove-portals':c.objects=c.objects.filter(o=>o.type!=='TeleportPortal');break;case 'disable-gravity-flip':c.objects.find(o=>o.type==='GravitySwitch').gravity=[0,-4.8];break;case 'disable-portal-rotation':c.objects.find(o=>o.id==='entry').velocityRotation=0;break;case 'freeze-spider-at-origin':delete c.targets[0].motion;break;case 'freeze-moving-anchor':delete c.ropes.find(r=>r.motion).motion;break;case 'rock-falls-during-release':c.ropes.find(r=>r.id==='rock-timer').breakAfter=3.2;break;case 'disable-rope-expiry':c.ropes.find(r=>r.id==='a').type='distance';break;case 'unsafe-gap-phase':for(const o of c.objects)o.motion.phase=p.phase;break;default:assert.ok(p.inputs,'unknown probe '+p.label);}return run(c,p.inputs??s.solution.actions);}

test('Cave31-40 are distinct valid twenty-second puzzles with accepted actual three-star references',()=>{
 assert.equal(levels.length,10);assert.equal(new Set(levels.map(s=>JSON.stringify([s.bodies,s.ropes,s.objects,s.targets]))).size,10);
 for(const s of levels){assert.equal(validateLevel(s),true);assert.equal(s.contentVersion,'cave-v2');assert.equal(s.chapter,4);assert.equal(s.roundSeconds,20);assert.equal(s.stars.length,3);const g=run(s);win(g,s.id);assert.equal(g.tick,s.solution.durationTicks);assert.deepEqual(g.trace,s.solution.actions);required(g,s,s.id);}
});

test('Cave actual restart restores all mutable simulation state and reproduces terminal state',()=>{
 for(const s of levels){const g=run(s),expected=fingerprint(g);g.restart();assert.equal(g.remaining,20);assert.equal(g.tick,0);assert.equal(g.cuts,0);assert.equal(g.result,null);assert.deepEqual(g.events,[]);assert.deepEqual(g.trace,[]);const fresh=new SpiderSimulation(s);fresh.start();assert.deepEqual(fingerprint(g),fingerprint(fresh));finish(g,s.solution.actions);assert.deepEqual(fingerprint(g),expected,`restart ${s.id}`);}
});

test('every Cave reference tolerates delay0..16 and final offsets-6..6 with accepted inputs',()=>{
 for(const s of levels)for(let delay=0;delay<=16;delay++)for(let jitter=-6;jitter<=6;jitter++){const actions=shift(s.solution.actions,delay,jitter),g=run(s,actions),label=`${s.id} delay${delay} jitter${jitter}`;win(g,label);assert.deepEqual(g.trace,actions,label);required(g,s,label);}
});

test('Cave40 tolerates independent jitter of every action over all17 initial delays',()=>{
 const s=spec(40);assert.equal(s.solution.actions.length,3);for(let i=0;i<s.ropes.length;i++)for(let j=i+1;j<s.ropes.length;j++)assert.ok(Math.hypot(...s.ropes[i].anchor.map((n,k)=>n-s.ropes[j].anchor[k]))>=.6,'40 anchors must offer separate native swipe targets');for(let delay=0;delay<=16;delay++)for(const a of [-6,0,6])for(const b of [-6,0,6])for(const c of [-6,0,6]){const actions=s.solution.actions.map((x,i)=>({...x,tick:Math.max(0,x.tick+delay+[a,b,c][i])})),g=run(s,actions),label=`40 delay${delay} offsets${a},${b},${c}`;win(g,label);required(g,s,label);assert.deepEqual(g.trace,actions,label);}
});

test('Cave evidence matches source, trace timestamps and independently rerun timing/adverse probes',()=>{
 assert.equal(evidence.length,10);for(const s of levels){const e=evidence.find(e=>e.id===s.id),g=run(s);assert.deepEqual(e.initialState,raw(s));assert.deepEqual(e.inputs.map(({seconds,...a})=>a),g.trace);for(const a of e.inputs)assert.equal(a.seconds,a.tick/60);assert.equal(e.ticks,g.tick);assert.equal(e.elapsed,g.time);assert.equal(e.stars,g.result.stars);assert.deepEqual(e.events,g.events);assert.equal(e.resetVerified,true);
 for(const p of e.probes){const actual=probe(s,p),label=`${s.id} ${p.label}`;assert.equal(p.outcome,actual.state,label);assert.equal(p.loss,actual.lossReason,label);if('stars'in p)assert.equal(p.stars,actual.result?.stars??0,label);if('events'in p)assert.deepEqual(p.events,actual.events,label);if(p.label==='unsafe-gap-phase')assert.equal(actual.lossReason,'hazard');}
 assert.equal(e.timing.length,221);for(const t of e.timing){const actual=run(s,shift(s.solution.actions,t.delay,t.jitter));assert.equal(t.outcome,actual.state);assert.equal(t.stars,actual.result?.stars??0);}assert.equal(e.timingTolerance.threeStarWins,221);
 }const final=evidence.at(-1).independentTiming;assert.equal(final.trials,459);assert.equal(final.threeStarWins,459);assert.equal(final.requiredEventPasses,459);
});

test('each Cave reference action is causally required for its three-star route',()=>{
 for(const s of levels)for(const a of s.solution.actions)assert.notEqual(run(s,s.solution.actions.filter(x=>x!==a)).result?.stars,3,`${s.id} omitted ${a.id}`);
});

test('Cave portals, launch rotation, gravity and moving target/anchor affect actual routes',()=>{
 for(const id of [33,34,40]){const s=spec(id),g=run(s);assert.ok(g.events.some(e=>e.type==='teleport'&&e.id==='entry'));assert.notEqual(changed(s,c=>c.objects=c.objects.filter(o=>o.type!=='TeleportPortal')).result?.stars,3,`${id} portal removal`);}
 assert.notEqual(changed(spec(34),c=>c.objects.find(o=>o.id==='entry').velocityRotation=0).result?.stars,3,'34 launch rotation');
 for(const id of [36,40]){const s=spec(id),g=run(s);assert.ok(g.events.some(e=>e.type==='gravity'));assert.ok(g.gravity[1]>0);assert.notEqual(changed(s,c=>c.objects.find(o=>o.type==='GravitySwitch').gravity=[...c.gravity]).result?.stars,3,`${id} gravity flip`);}
 for(const id of [31,40]){const s=spec(id),g=run(s),t=g.targets[0];assert.ok(t.motion);assert.ok(Math.abs(t.x-t.position[0])>.05,`${id} actual target travel`);assert.notEqual(changed(s,c=>delete c.targets[0].motion).result?.stars,3,`${id} moving target effect`);}
 const s=spec(32),moving=s.ropes.find(r=>r.motion);assert.ok(moving);const g=run(s);assert.ok(Math.hypot(...g.ropes.find(r=>r.id===moving.id).anchor.map((x,i)=>x-moving.anchor[i]))>.05);assert.notEqual(changed(s,c=>delete c.ropes.find(r=>r.id===moving.id).motion).result?.stars,3,'32 moving anchor effect');
});

test('Cave35 and37 auto-breaks are deterministic and separate from player cuts',()=>{
 for(const id of [35,37]){const s=spec(id),fragile=s.ropes.filter(r=>r.type==='fragile');assert.ok(fragile.length);for(const r of fragile){assert.equal(r.visualStyle,'cave-warning');assert.equal(r.warningSeconds,1);assert.ok(r.breakAfter>=r.warningSeconds);}
 const observed=new Map(),g=run(s,undefined,state=>{for(const r of fragile)if(state.events.some(e=>e.type==='ropeBreak'&&e.id===r.id)&&!observed.has(r.id))observed.set(r.id,state.tick);});win(g,id);assert.equal(g.cuts,s.solution.actions.filter(a=>a.kind==='cut').length);for(const r of fragile){assert.ok(g.events.some(e=>e.type==='ropeBreak'&&e.id===r.id));assert.ok(!g.trace.some(a=>a.id===r.id));assert.ok(Math.abs(observed.get(r.id)/60-r.breakAfter)<=1/60+1e-9);}}
 const s=spec(35),rock=s.bodies.find(b=>b.type==='FallingRock');assert.equal(rock.visualStyle,'cave-warning');const danger=changed(s,c=>c.ropes.find(r=>r.body===rock.id).breakAfter=3.2);assert.equal(danger.lossReason,'rock');
 assert.notEqual(changed(spec(37),c=>{for(const r of c.ropes)if(r.type==='fragile')r.type='distance';}).result?.stars,3,'37 rope expiry necessary');
});

test('Cave39 timed stars actually expire and delayed release misses the three-star route',()=>{
 const s=spec(39);assert.equal(s.starWindows.length,3);const g=run(s);win(g,39);assert.ok(g.stars.every(x=>x.collected));const late=run(s,shift(s.solution.actions,210,0));assert.notEqual(late.result?.stars,3);assert.ok(late.events.some(e=>e.type==='starExpire'));assert.ok(late.stars.some(x=>x.expired&&!x.collected));
});

test('Task08 protects approved chapters, simulation, server, progress and immutablev1 hashes',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../reports/spider-task-08/baseline.json',import.meta.url)));assert.equal(Object.keys(baseline.files).length,58);assert.deepEqual(Object.keys(baseline.allowedVisualExtensionFiles),['public/spider/game-objects.js']);assert.equal(baseline.allowedVisualExtensionFiles['public/spider/game-objects.js'].sha256,'9458ef3f7236db69e7b5d669c4be06fd2f832a99b3a40e43ffea6e74ee81f129');
 // Subsequent authorized transition/exit saving changes adapter/server/ranking;
 // dedicated API/session/SQL tests cover those. Engine and level hashes remain exact.
 for(const[path,{sha256}]of Object.entries(baseline.files)){if(['public/spider/game.js','server.mjs','spider-leaderboard.mjs'].includes(path))continue;const actual=createHash('sha256').update(preLoadingArtSource(path,await readFile(new URL('../'+path,import.meta.url),'utf8'))).digest('hex');assert.equal(actual,sha256,path);}
 for(const s of SPIDER_LEVELS.slice(40)){assert.deepEqual(raw(s),historical[s.id-1]);win(replaySolution(s).game,s.id);}
});
