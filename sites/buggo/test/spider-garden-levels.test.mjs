import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/legacy-v2/levels.js';
import {replaySolution,validateLevel} from '../public/spider/physics.js';
import {SPIDER_LEVELS as legacy} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
const garden=SPIDER_LEVELS.slice(0,10);
function variant(spec,delta){const copy=structuredClone(spec);delete copy.solution.durationTicks;delete copy.solution.verifiedStars;const actions=copy.solution.actions,last=actions.length-1;actions[last].tick=Math.max(actions[last-1]?.tick??0,actions[last].tick+delta);return copy;}
test('ten Garden v2 puzzles have distinct validated layouts, 1–3 actions and real three-star witnesses',()=>{
 assert.equal(new Set(garden.map(s=>JSON.stringify([s.bodies,s.targets,s.ropes,s.objects]))).size,10);
 for(const spec of garden){assert.equal(validateLevel(spec),true);assert.equal(spec.contentVersion,'garden-v2');assert.equal(spec.roundSeconds,20);assert.ok(spec.ropes.length>=1&&spec.ropes.length<=3);assert.ok(spec.objects.length<=2);assert.ok(spec.solution.actions.length>=1&&spec.solution.actions.length<=3);
  const a=replaySolution(spec).game,b=replaySolution(spec).game;assert.equal(a.state,'won');assert.equal(a.result.stars,3);assert.ok(a.time<20);assert.equal(a.tick,spec.solution.durationTicks);assert.deepEqual([a.bodies,a.ropes,a.objects,a.stars,a.trace,a.result,a.tick],[b.bodies,b.ropes,b.objects,b.stars,b.trace,b.result,b.tick]);
 }
});
test('all ten tutorial references tolerate final-cut error of ±100ms with three stars',()=>{
 for(const spec of garden)for(const delta of [-6,6]){const game=replaySolution(variant(spec,delta)).game;assert.equal(game.state,'won',`level${spec.id} delta${delta}`);assert.equal(game.result.stars,3,`level${spec.id} delta${delta}`);}
});
test('chapter designs exercise ordering, high star, leaf collision, elastic and real spike hazards',()=>{
 const wrong=structuredClone(garden[1]);wrong.solution.actions=wrong.solution.actions.map((a,i)=>({...a,id:wrong.solution.actions[wrong.solution.actions.length-1-i].id}));assert.notEqual(replaySolution(wrong).game.result?.stars,3);
 assert.ok(garden[3].stars.some(p=>p[1]>garden[3].bodies[0].position[1]));
 const drop=id=>{const copy=structuredClone(garden[id-1]);delete copy.solution.durationTicks;copy.solution.actions.forEach(a=>a.tick=0);return replaySolution(copy).game;};
 assert.ok(drop(5).events.some(e=>e.type==='platform'&&e.id==='leaf-shield'));
 for(const id of [7,10])assert.ok(replaySolution(garden[id-1]).game.events.some(e=>e.type==='elastic'));
 for(const id of [8,10])assert.equal(drop(id).lossReason,'hazard');
 assert.equal(garden[8].ropes.length,3);
});
test('Garden evidence matches approved source and historic tutorial; unrevised chapter5 remains preserved',async()=>{
 const evidence=JSON.parse(await readFile(new URL('../reports/spider-task-05/garden-design.json',import.meta.url)));
 for(const spec of garden){const entry=evidence.find(e=>e.id===spec.id);const {schemaVersion,timeLimit,winCondition,failConditions,...raw}=spec;assert.deepEqual(entry.initialState,raw);const game=replaySolution(spec).game;assert.deepEqual(entry.inputs.map(({seconds,...a})=>a),game.trace);assert.equal(entry.ticks,game.tick);}
 for(const key of ['bodies','targets','stars','ropes','objects','gravity'])assert.deepEqual(garden[0][key],legacy[0][key]);
 for(const spec of SPIDER_LEVELS.slice(40)){const {schemaVersion,timeLimit,winCondition,failConditions,...raw}=spec;assert.deepEqual(raw,legacy[spec.id-1]);}
});
