// Read-only audit of shipped levels. Writes evidence only, never authored/runtime assets.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {SPIDER_LEVELS,loadAllChapters} from '../../public/spider/levels.js';
import {validateLevel,replaySolution,SpiderSimulation} from '../../public/spider/physics.js';
import {replaySpider} from '../../public/spider/engine.js';
await loadAllChapters();
const fingerprint=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const results=[];
for(const spec of SPIDER_LEVELS){
 validateLevel(spec);
 const {game}=replaySolution(spec),repeat=replaySolution(spec).game;
 assert.equal(game.state,'won');assert.equal(game.result.stars,3);assert.ok(game.time<20);
 assert.equal(fingerprint([game.bodies,game.result,game.trace]),fingerprint([repeat.bodies,repeat.result,repeat.trace]));
 assert.deepEqual(await replaySpider(game.trace,spec.id),{score:3,level:spec.id,caught:game.captureOrder.length,seconds:game.time,perfect:game.result.perfect});
 game.restart();assert.equal(game.tick,0);assert.equal(game.remaining,20);assert.equal(game.trace.length,0);
 const reset=new SpiderSimulation(spec);reset.start();assert.equal(fingerprint([game.bodies,game.ropes,game.objects,game.stars]),fingerprint([reset.bodies,reset.ropes,reset.objects,reset.stars]));
 const perturbations=[];
 for(let i=0;i<spec.solution.actions.length;i++)for(const delta of [-3,3]){
  const copy=structuredClone(spec);copy.solution.actions[i].tick=Math.max(0,copy.solution.actions[i].tick+delta);copy.solution.actions.sort((a,b)=>a.tick-b.tick);
  const trial=replaySolution(copy).game;perturbations.push({index:i,delta,outcome:trial.state,stars:trial.result?.stars??0});
 }
 const types=[...new Set(spec.objects.map(o=>o.type))];
 const last=spec.solution.actions.at(-1)?.tick??0;
 results.push({id:spec.id,name:spec.name,world:spec.world,difficulty:spec.difficulty,layout:{bodies:spec.bodies.length,targets:spec.targets.length,ropes:spec.ropes.length,objects:spec.objects.length,types,moving:[...spec.bodies,...spec.targets,...spec.ropes,...spec.objects].filter(x=>x.motion).length},initialState:spec,initialStateSHA256:fingerprint(spec),inputs:spec.solution.actions.map(a=>({...a,seconds:a.tick/60})),outcome:repeat.state,stars:repeat.result.stars,elapsed:repeat.time,ticks:repeat.tick,actions:spec.solution.actions.length,lastInputSeconds:last/60,cutCount:repeat.cuts,perturbations,perturbationThreeStarPasses:perturbations.filter(x=>x.outcome==='won'&&x.stars===3).length,deterministicRepeat:true,resetReproducesInitialState:true,serverReplay:true});
}
assert.equal(results.length,50);
await writeFile(new URL('./level-results.json',import.meta.url),JSON.stringify(results,null,2));
const signatures=SPIDER_LEVELS.map(s=>JSON.stringify([s.bodies,s.targets,s.ropes,s.objects]));
console.log(JSON.stringify({levels:results.length,stars:results.reduce((s,l)=>s+l.stars,0),uniqueLayouts:new Set(signatures).size,minElapsed:Math.min(...results.map(l=>l.elapsed)),maxElapsed:Math.max(...results.map(l=>l.elapsed)),zeroActionLevels:results.filter(l=>!l.actions).map(l=>l.id),oneActionLevels:results.filter(l=>l.actions===1).map(l=>l.id),serverReplay:50,deterministicRepeat:50,reset:50,perturbationTrials:results.reduce((s,l)=>s+l.perturbations.length,0)},null,2));
