import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {loadAllChapters,SPIDER_LEVELS} from '../public/spider/legacy-v2/levels.js';
import {SpiderPuzzle,replaySpider,SPIDER_RULES} from '../public/spider/legacy-v2/engine.js';
import {replaySolution} from '../public/spider/physics.js';
import {replaySpider as historicalReplay,SPIDER_RULES as historicalRules} from '../public/spider/legacy-v1/engine.js';
import {SPIDER_LEVELS as legacyLevels} from '../public/spider/legacy-v1/levels.js';
import {replaySolution as legacySolution} from '../public/spider/legacy-v1/physics.js';
await loadAllChapters();

test('all fifty historical configs retain exact v1 physics while v2 leaves chapter5 unchanged',async()=>{
 const provenance=JSON.parse(await readFile(new URL('../reports/spider-task-02/legacy-provenance.json',import.meta.url)));
 assert.equal(SPIDER_RULES,'spider-web-master-v2');assert.equal(historicalRules,'spider-web-master-v1');
 for(const name of ['engine','physics']){
  const source=await readFile(new URL(`../public/spider/legacy-v1/${name}.js`,import.meta.url),'utf8');
  const original=source.replaceAll('\r\n','\n').split('\n').slice(1).join('\n');
  assert.equal(createHash('sha256').update(original).digest('hex'),provenance.sources[name],`frozen ${name}`);
 }
 for(const spec of legacyLevels){
  const original=legacyLevels[spec.id-1];
  assert.equal(createHash('sha256').update(JSON.stringify(original)).digest('hex'),provenance.levels[spec.id-1].sha256);
  const a=replaySolution(spec).game,b=legacySolution(original).game;
  assert.equal(a.state,'won');assert.equal(a.result.stars,3);
  for(const key of ['tick','cuts','bodies','ropes','objects','stars','targets','trace','result','captureOrder','lossReason'])assert.deepEqual(a[key],b[key],`level ${spec.id}: ${key}`);
  if(spec.id>40){
   assert.deepEqual(await replaySpider(a.trace,spec.id),await historicalReplay(a.trace,spec.id));
   const {schemaVersion,timeLimit,winCondition,failConditions,...current}=SPIDER_LEVELS[spec.id-1];assert.deepEqual(current,original);
  }
  a.restart();b.restart();for(const key of ['tick','bodies','ropes','stars','objects'])assert.deepEqual(a[key],b[key]);
 }
});

test('historical v1 replay stays independent when mutable campaign data changes',async()=>{
 // npm test shares module state between files; mutation probes belong in a child process.
 const moduleURL=path=>JSON.stringify(new URL(path,import.meta.url).href);
 execFileSync(process.execPath,['--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {SPIDER_LEVELS,loadAllChapters} from ${moduleURL('../public/spider/legacy-v2/levels.js')};
  import {replaySpider} from ${moduleURL('../public/spider/legacy-v2/engine.js')};
  import {replaySpider as historicalReplay} from ${moduleURL('../public/spider/legacy-v1/engine.js')};
  import {SPIDER_LEVELS as legacy} from ${moduleURL('../public/spider/legacy-v1/levels.js')};
  import {replaySolution} from ${moduleURL('../public/spider/legacy-v1/physics.js')};
  await loadAllChapters();const trace=replaySolution(legacy[0]).game.trace,expected=await historicalReplay(trace,1);
  SPIDER_LEVELS[0].targets[0].position=[99,99];assert.equal(await replaySpider(trace,1),null);
  assert.deepEqual(await historicalReplay(trace,1),expected);
 `]);
 const server=await readFile(new URL('../server.mjs',import.meta.url),'utf8');
 assert.match(server,/from "\.\/public\/spider\/legacy-v1\/engine\.js"/);
});

test('load failure is atomic and next advances only a won non-final level, without changing ids',async()=>{
 const game=new SpiderPuzzle(1);game.start();game.cut('a');while(game.state==='playing')game.step();
 assert.equal(game.state,'won');assert.equal(await game.next(),true);assert.equal(game.level,2);assert.equal(game.state,'ready');assert.equal(game.remaining,20);
 assert.equal(await game.next(),false);const snapshot=JSON.stringify(game);
 const invalid=structuredClone(SPIDER_LEVELS[2]);invalid.gravity=[NaN,0];assert.throws(()=>game.load(invalid));assert.equal(JSON.stringify(game),snapshot);
 game.load(50);game.state='won';assert.equal(await game.next(),false);assert.equal(game.level,50);
 game.load(1);game.start();game.cut('a');game.restart();assert.equal(game.cuts,0);assert.deepEqual(game.trace,[]);assert.equal(game.remaining,20);
});

test('async next handles chapter boundaries, duplicate calls and stale completion after reset',async()=>{
 const game=new SpiderPuzzle(10);game.state='won';
 assert.deepEqual(await Promise.all([game.next(),game.next()]),[true,false]);assert.equal(game.level,11);assert.equal(game.state,'ready');
 game.state='won';const pending=game.next();game.load(1);assert.equal(await pending,false);assert.equal(game.level,1);assert.equal(game.state,'ready');
});
