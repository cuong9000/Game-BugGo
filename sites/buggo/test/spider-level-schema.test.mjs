import test from 'node:test';
import assert from 'node:assert/strict';
import {SPIDER_LEVELS,loadAllChapters,loadChapter} from '../public/spider/levels.js';
import {LEVEL_SCHEMA_VERSION,normalizeLegacyLevel,normalizeChapter,validateLevel} from '../public/spider/level-schema.js';
import {SpiderSimulation,replaySolution} from '../public/spider/physics.js';
import {SPIDER_LEVELS as legacyFixtures} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
const draft = (id=1) => structuredClone(SPIDER_LEVELS[id-1]);

test('all fifty normalized configs have schema-v1 semantics and JSON roundtrip preserves the real result',()=>{
 assert.equal(LEVEL_SCHEMA_VERSION,1);
 for (const spec of SPIDER_LEVELS) {
  assert.equal(spec.schemaVersion,1);assert.equal(spec.chapter,Math.ceil(spec.id/10));assert.equal(spec.timeLimit,20);
  assert.equal(spec.winCondition,'all-prey-caught');assert.deepEqual(spec.failConditions,['timeout','floor','hazard','rock','order']);
  const restored=normalizeLegacyLevel(JSON.parse(JSON.stringify(spec)));
  assert.deepEqual(restored,spec);const first=replaySolution(spec).game,second=replaySolution(restored).game;
  assert.deepEqual([second.result,second.tick,second.trace,second.bodies],[first.result,first.tick,first.trace,first.bodies]);
 }
});

test('legacy adaptation is detached, idempotent and does not mutate original authored modules',async()=>{
 const raw=(await import('../public/spider/levels/01.js')).default,before=structuredClone(raw),normalized=normalizeLegacyLevel(raw);
 assert.equal(raw.schemaVersion,undefined);assert.deepEqual(raw,before);assert.deepEqual(normalizeLegacyLevel(normalized),normalized);
 normalized.bodies[0].position[0]=.25;assert.deepEqual(raw,before);
 assert.deepEqual((await loadChapter(1))[0],SPIDER_LEVELS[0]);
});

test('chapter normalization validates the complete import before exposing any level',async()=>{
 const source=(await import('../public/spider/chapters/1.js')).default,before=structuredClone(source),catalog=draft();
 const invalid=structuredClone(source);invalid[9].ropes[0].body='missing';assert.throws(()=>normalizeChapter(invalid,1));
 assert.deepEqual(source,before);assert.deepEqual(SPIDER_LEVELS[0],catalog);
 const duplicate=structuredClone(source);duplicate[9]=duplicate[0];assert.throws(()=>normalizeChapter(duplicate,1));
 assert.throws(()=>normalizeChapter(source.slice(0,9),1));assert.throws(()=>normalizeChapter(source,2));
});

test('chapter loader reuses validated imports and rejects invalid requests without changing the catalog',async()=>{
 const before=structuredClone(SPIDER_LEVELS),request=loadChapter(2);
 assert.equal(loadChapter(2),request);assert.equal((await request)[0],SPIDER_LEVELS[10]);
 for (const chapter of [0,6,1.5,'2',NaN]) await assert.rejects(loadChapter(chapter),/Unknown chapter/);
 assert.deepEqual(SPIDER_LEVELS,before);
});

test('invalid load/reset fails atomically and valid edited level data changes physics without engine edits',()=>{
 const game=new SpiderSimulation(draft());game.start();game.step();const before=JSON.stringify(game),bad=draft();bad.gravity[0]=Infinity;
 assert.throws(()=>game.reset(bad));assert.equal(JSON.stringify(game),before);
 const edited=draft();edited.bodies[0].position[0]=1;edited.ropes[0].anchor[0]=1;
 game.reset(edited);assert.equal(game.x,1);assert.equal(game.state,'ready');assert.equal(game.remaining,20);
 game.start();game.cut('a');game.step();assert.notEqual(game.x,new SpiderSimulation(draft()).x);
});

test('schema rejects unsupported metadata, inconsistent aliases and nonfinite nested properties',()=>{
 for (const mutate of [
  s=>s.schemaVersion=2,s=>delete s.timeLimit,s=>s.chapter=2,s=>s.world=2,s=>s.timeLimit=19,s=>s.roundSeconds=19,
  s=>s.difficulty='Impossible',s=>s.winCondition='auto-win',s=>s.failConditions=['timeout'],
  s=>s.objects.push({id:'bad',type:'WindFan',position:[0,2],force:[NaN,0]}),
  s=>s.ropes[0].length=Infinity,s=>s.bodies[0].position=[0,Infinity],s=>s.debug={nested:{value:Infinity}},
  s=>s.stars[0]=[0,NaN],s=>s.prey=[Infinity,0],s=>s.bodies[0].motion={x:1,speed:'fast'}
 ]) {const spec=draft();mutate(spec);assert.throws(()=>validateLevel(spec));assert.throws(()=>new SpiderSimulation(spec));}
 const informational=draft();informational.prey=[1,3];assert.equal(validateLevel(informational),true);
});

test('schema rejects bad entity references, generated ID conflicts, unsupported rope types and activation cycles',()=>{
 for (const [id,mutate] of [
  [1,s=>s.ropes[0].body='missing'],[1,s=>s.targets[0].id=s.bodies[0].id],[1,s=>s.ropes[0].type='magic'],
  [1,s=>s.targets[0].accepts=['missing']],[43,s=>s.captureOrder=['gold','gold']],
  [32,s=>s.objects[0].ropeType='magic'],[32,s=>s.targets[0].id='auto-hook'],
  [28,s=>s.objects[0].activates=['missing']],
  [28,s=>{s.objects[0].activates=[s.objects[1].id];s.objects[1].activates=[s.objects[0].id];}],
  [28,s=>{s.objects[0].requires=s.objects[1].id;s.objects[1].requires=s.objects[0].id;}],
  [27,s=>s.objects.find(o=>o.linkWeight).linkWeight='fly']
 ]) {const spec=normalizeLegacyLevel(legacyFixtures[id-1]);mutate(spec);assert.throws(()=>validateLevel(spec));}
});

test('schema validates ordered reference actions and dynamic anchors without treating proof metadata as gameplay',()=>{
 for (const mutate of [
  s=>s.solution.actions[0].id='missing',s=>s.solution.actions[0].kind='teleport',s=>s.solution.actions[0].tick=1200,
  s=>s.solution.actions[0].tick=-1,s=>s.solution.actions[0].tick=.5,
  s=>s.solution.actions[0].extra=true,s=>s.solution.actions.push({...s.solution.actions[0]}),
  s=>s.solution.durationTicks=0,s=>s.solution.verifiedStars=4
 ]) {const spec=draft();mutate(spec);assert.throws(()=>validateLevel(spec));}
 const unsorted=normalizeLegacyLevel(legacyFixtures[3]);unsorted.solution.actions.reverse();assert.throws(()=>validateLevel(unsorted));
 const wrongPop=draft();wrongPop.solution.actions[0].kind='pop';assert.throws(()=>validateLevel(wrongPop));
 for (const id of [32,33,38,39,40]) assert.equal(validateLevel(draft(id)),true);
 const unverified=draft();delete unverified.solution.durationTicks;delete unverified.solution.verifiedStars;assert.equal(validateLevel(unverified),true);
});
