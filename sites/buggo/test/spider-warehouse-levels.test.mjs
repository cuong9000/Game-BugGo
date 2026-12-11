import test from 'node:test';
import {preLoadingArtSource} from '../test-support/pre-loading-art-source.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/legacy-v2/levels.js';
import {SpiderSimulation,replaySolution,validateLevel} from '../public/spider/physics.js';
import {SPIDER_LEVELS as historical} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
const levels=SPIDER_LEVELS.slice(20,30),clone=structuredClone;
const evidence=JSON.parse(await readFile(new URL('../reports/spider-task-07/warehouse-design.json',import.meta.url)));
const spec=id=>levels[id-21];
const raw=s=>{const {schemaVersion,timeLimit,winCondition,failConditions,...data}=s;return data;};
function run(s,actions=s.solution.actions,inspect=()=>{}){const g=new SpiderSimulation(s);g.start();finish(g,actions,inspect);return g;}
function finish(g,actions,inspect=()=>{}){while(g.state==='playing'&&g.tick<1200){for(const a of actions)if(a.tick===g.tick)assert.equal(g[a.kind](a.id),true,`${g.level} rejected ${a.id} at ${a.tick}`);inspect(g);g.step();}return g;}
const fingerprint=g=>clone(Object.fromEntries(['state','tick','cuts','events','trace','result','lossReason','gravity','captureOrder','bodies','ropes','objects','stars','targets'].map(k=>[k,g[k]])));
const shift=(actions,delay,jitter)=>actions.map((a,i)=>({...a,tick:Math.max(i?actions[i-1].tick+delay:0,a.tick+delay+(i===actions.length-1?jitter:0))}));
function changed(s,mutate,actions=s.solution.actions){const c=clone(s);mutate(c);return run(c,actions);}
function probe(s,p){const c=clone(s);if(p.label.startsWith('disable-effect-')){const o=c.objects.find(o=>o.id===p.label.slice(15));assert.ok(o,p.label);if(o.linkWeight)delete o.linkWeight;else if(o.type==='PressureSwitch')o.activates=[];else if(o.type==='ConveyorBelt')o.speed=0;else assert.fail('unknown effect '+p.label);}else if(p.label==='freeze-gears-closed'){for(const o of c.objects)if(o.type==='RotatingGear')o.spin=0;}else if(p.label==='unsafe-electric-phase')c.objects.find(o=>o.type==='ElectricTrap').phase=p.phase;else assert.ok(p.inputs,'unknown probe '+p.label);return run(c,p.inputs??s.solution.actions);}
function win(g,label){assert.equal(g.state,'won',label);assert.equal(g.result.stars,3,label);assert.ok(g.time<20,label);}
function required(g,s,label){for(const e of s.solution.expectedEvents)assert.ok(g.events.some(a=>a.type+':'+a.id===e),`${label} ${e}`);}

test('Warehouse21-30 are distinct valid twenty-second puzzles with actual three-star references',()=>{
 assert.equal(levels.length,10);assert.equal(new Set(levels.map(s=>JSON.stringify([s.bodies,s.ropes,s.objects,s.targets]))).size,10);
 for(const s of levels){assert.equal(validateLevel(s),true);assert.equal(s.contentVersion,'warehouse-v2');assert.equal(s.chapter,3);assert.equal(s.roundSeconds,20);assert.equal(s.stars.length,3);assert.ok(s.ropes.length>=2&&s.ropes.length<=5);assert.ok(s.solution.actions.length>=2&&s.solution.actions.length<=5);assert.ok(s.objects.length>=2&&s.objects.length<=5);const g=run(s);win(g,s.id);assert.equal(g.tick,s.solution.durationTicks);assert.deepEqual(g.trace,s.solution.actions);required(g,s,s.id);}
});

test('Warehouse actual restart restores every mutable field and reproduces terminal state',()=>{
 for(const s of levels){const g=run(s),expected=fingerprint(g);g.restart();assert.equal(g.remaining,20);assert.equal(g.tick,0);assert.equal(g.cuts,0);assert.equal(g.result,null);assert.deepEqual(g.events,[]);assert.deepEqual(g.trace,[]);const fresh=new SpiderSimulation(s);fresh.start();assert.deepEqual(fingerprint(g),fingerprint(fresh));finish(g,s.solution.actions);assert.deepEqual(fingerprint(g),expected,`restart ${s.id}`);}
});

test('every Warehouse reference tolerates delay0..16 and all final offsets-6..6 with accepted inputs',()=>{
 for(const s of levels)for(let delay=0;delay<=16;delay++)for(let jitter=-6;jitter<=6;jitter++){const inputs=shift(s.solution.actions,delay,jitter),g=run(s,inputs),label=`${s.id} delay${delay} jitter${jitter}`;win(g,label);assert.deepEqual(g.trace,inputs,label);required(g,s,label);}
});

test('Warehouse finale tolerates independent action jitter with native initial delay',()=>{
 const s=spec(30);for(let delay=0;delay<=8;delay++)for(const a of [-6,0,6])for(const b of [-6,0,6])for(const c of [-6,0,6])for(const d of [-6,0,6]){const actions=s.solution.actions.map((x,i)=>({...x,tick:Math.max(0,x.tick+delay+[a,b,c,d][i])})),g=run(s,actions),label=`30 delay${delay} jitter${a},${b},${c},${d}`;win(g,label);required(g,s,label);assert.deepEqual(g.trace,actions,label);}
});

test('Warehouse mechanisms have causal physical effects, hazards and counterweight contact',()=>{
 for(const s of levels)for(const a of s.solution.actions){const g=run(s,s.solution.actions.filter(x=>x!==a));assert.notEqual(g.result?.stars,3,`${s.id} omitted ${a.id}`);}
 for(const e of evidence)for(const p of e.probes.filter(p=>p.label.startsWith('disable-effect-')))assert.notEqual(probe(spec(e.id),p).result?.stars,3,`${e.id} ${p.label}`);
 assert.equal(run(spec(23),spec(23).solution.actions.filter(a=>a.id!=='rock-rope')).lossReason,'rock');
 for(const id of [21,30]){const g=run(spec(id)),bar=g.objects.find(o=>o.id==='lift-bar'),initial=spec(id).objects.find(o=>o.id==='lift-bar');assert.ok(Math.hypot(bar.x-initial.position[0],bar.y-initial.position[1])>1);}
 for(const [id,button,weight]of [[24,'scale','weight'],[29,'rock-switch','rock'],[30,'rock-switch','rock']]){let contact=false;const g=run(spec(id),undefined,state=>{const o=state.objects.find(x=>x.id===button),w=state.bodies.find(x=>x.id===weight);if(o.used){if(!contact)assert.ok(Math.abs(w.x-o.x)<o.w/2+w.radius+.05&&Math.abs(w.y-o.y)<o.h/2+w.radius+.15,`${id} actual weight contact`);contact=true;assert.ok(state.events.some(e=>e.type==='switch'&&e.id===button));}if(!o.used)assert.equal(state.objects.find(x=>x.id==='door').open,0);});assert.ok(contact,id);assert.equal(g.objects.find(o=>o.id===button).type,'PressureSwitch');assert.equal(g.bodies.find(b=>b.id===weight).role,'weight');assert.ok(g.objects.find(o=>o.id==='door').open>.9);}
 const belt=run(spec(28));assert.ok(belt.events.some(e=>e.type==='platform'&&e.id==='belt'));assert.ok(Math.abs(belt.x-spec(28).bodies[0].position[0])>.5);
 for(const id of [25,26,30]){const e=evidence.find(e=>e.id===id),p=e.probes.find(p=>['freeze-gears-closed','unsafe-electric-phase'].includes(p.label)),g=probe(spec(id),p);assert.equal(g.lossReason,'hazard',id);}
 for(const id of [26,30]){const g=run(spec(id));for(const type of ['electricWarning','electricActive','electricSafe'])assert.ok(g.events.some(e=>e.type===type),`${id} ${type}`);}
});

test('Warehouse27 enforces ordered switch contacts through actual physical access gates',()=>{
 const s=spec(27),seen=[];let last=0;const g=run(s,undefined,state=>{for(const e of state.events.slice(last))if(e.type==='switch'&&['switch-a','switch-b'].includes(e.id))seen.push({id:e.id,tick:state.tick});last=state.events.length;const a=state.objects.find(o=>o.id==='switch-a'),b=state.objects.find(o=>o.id==='switch-b');if(!a.used){assert.equal(b.used,false);assert.equal(state.objects.find(o=>o.id==='access-door').open,0);}if(b.used)assert.ok(state.objects.find(o=>o.id==='access-door').open>.5);});win(g,27);assert.deepEqual(seen.map(e=>e.id),['switch-a','switch-b']);assert.ok(seen[1].tick>seen[0].tick);
 const noLeft=run(s,s.solution.actions.filter(a=>a.id!=='left-weight-rope'));assert.ok(!noLeft.events.some(e=>e.type==='switch'&&e.id==='switch-b'));assert.equal(noLeft.objects.find(o=>o.id==='final-door').open,0);assert.notEqual(noLeft.result?.stars,3);
 const noAccess=changed(s,c=>c.objects.find(o=>o.id==='switch-a').activates=[]);assert.ok(!noAccess.events.some(e=>e.type==='switch'&&e.id==='switch-b'));assert.notEqual(noAccess.result?.stars,3);
});

test('Warehouse evidence exactly matches source, actual trace timestamps, reset, probes and timing results',()=>{
 assert.equal(evidence.length,10);for(const s of levels){const e=evidence.find(e=>e.id===s.id),g=run(s);assert.deepEqual(e.initialState,raw(s));assert.deepEqual(e.inputs.map(({seconds,...a})=>a),g.trace);for(const a of e.inputs)assert.equal(a.seconds,a.tick/60);assert.equal(e.ticks,g.tick);assert.equal(e.elapsed,g.time);assert.equal(e.stars,g.result.stars);assert.deepEqual(e.events,g.events);assert.equal(e.resetVerified,true);
 for(const p of e.probes){const actual=probe(s,p),label=`${s.id} ${p.label}`;assert.equal(p.outcome,actual.state,label);assert.equal(p.stars,actual.result?.stars??0,label);assert.equal(p.loss,actual.lossReason,label);assert.deepEqual(p.events,actual.events,label);}
 assert.equal(e.timing.length,221);for(const t of e.timing){const actual=run(s,shift(s.solution.actions,t.delay,t.jitter));assert.equal(t.outcome,actual.state);assert.equal(t.stars,actual.result?.stars??0);}assert.equal(e.timingTolerance.threeStarWins,221);
 }assert.equal(evidence.at(-1).independentTiming.trials,729);assert.equal(evidence.at(-1).independentTiming.threeStarWins,729);assert.equal(evidence.at(-1).independentTiming.requiredEventPasses,729);
});

test('Task07 protects its baseline outside authorized Cave changes and preserves chapter5',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../reports/spider-task-07/baseline.json',import.meta.url)));assert.equal(Object.keys(baseline.files).length,57);
 for(const[path,{sha256}]of Object.entries(baseline.files)){if(['public/spider/game.js','server.mjs','spider-leaderboard.mjs'].includes(path)||path==='public/spider/environments/cave.js'||/^public\/spider\/levels\/(3[1-9]|40)\.js$/.test(path))continue;const actual=createHash('sha256').update(preLoadingArtSource(path,await readFile(new URL('../'+path,import.meta.url),'utf8'))).digest('hex');assert.equal(actual,sha256,path);}
 for(const s of SPIDER_LEVELS.slice(40)){assert.deepEqual(raw(s),historical[s.id-1]);win(replaySolution(s).game,s.id);}
});
