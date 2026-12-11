import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {once} from 'node:events';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/levels.js';import {SpiderPuzzle,replaySpider,SPIDER_RULES} from '../public/spider/engine.js';import {SPIDER_LEVELS as OLD,loadAllChapters as loadOld} from '../public/spider/legacy-v2/levels.js';import {replaySpider as replayOld} from '../public/spider/legacy-v2/engine.js';import {SpiderSimulation,replaySolution,validateLevel} from '../public/spider/physics.js';import {replayEarlyExit} from '../early-exit-replay.mjs';import {createTestDatabase} from '../test-support/database.mjs';import {createBuggo} from '../server.mjs';
await loadAllChapters();await loadOld();
function run(spec,actions=spec.solution.actions){const g=new SpiderSimulation(spec);g.start();let i=0;while(g.state==='playing'){while(actions[i]?.tick===g.tick){const a=actions[i++];if(!g[a.kind](a.id))return g;}g.step();}return g;}
test('Hard catalog preserves all ten tutorial levels and all fifty original V2 hashes',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../reports/spider-hard/baseline.json',import.meta.url)));assert.equal(SPIDER_RULES,'spider-web-master-v3');
 for(let i=0;i<50;i++){assert.equal(createHash('sha256').update(JSON.stringify(OLD[i])).digest('hex'),baseline.levels[i].hash);if(i<10)assert.deepEqual(SPIDER_LEVELS[i],OLD[i]);else{assert.equal(SPIDER_LEVELS[i].contentVersion,'hard-v3');assert.deepEqual(SPIDER_LEVELS[i].stars,OLD[i].stars);assert.equal(SPIDER_LEVELS[i].roundSeconds,20);assert.ok(SPIDER_LEVELS[i].starWindows.length===3);}}
});
test('all50Hard reference solutions win150stars under20s, reset deterministically and verify online',async()=>{
 for(const spec of SPIDER_LEVELS){assert.equal(validateLevel(spec),true);const a=run(spec);assert.equal(a.state,'won','level'+spec.id);assert.equal(a.result.stars,3,'level'+spec.id);assert.equal(a.tick,spec.solution.durationTicks);assert.ok(a.time<20);assert.deepEqual(a.trace,spec.solution.actions);assert.equal((await replaySpider(a.trace,spec.id)).score,3);a.restart();assert.equal(a.tick,0);assert.equal(a.remaining,20);assert.deepEqual(a.trace,[]);const b=run(spec);assert.deepEqual(a.bodies,new SpiderSimulation(spec).bodies);assert.equal(b.result.stars,3);}
});
test('moving entities gain15-25percent on21-40 and final support ropes are causal',()=>{
 for(const spec of SPIDER_LEVELS.slice(20,40)){const factor=1.15+(spec.id-21)/19*.1;for(const old of [...OLD[spec.id-1].objects,...OLD[spec.id-1].ropes]){const current=[...spec.objects,...spec.ropes].find(x=>x.id===old.id);if(old.motion)assert.ok(Math.abs(current.motion.speed-(old.motion.speed??1)*factor)<1e-10);if(old.spin)assert.ok(Math.abs(current.spin-old.spin*factor)<1e-10);}}
 for(const spec of SPIDER_LEVELS.slice(40)){assert.ok(spec.ropes.some(r=>r.id==='hard-support'));const g=run(spec,spec.solution.actions.filter(a=>a.id!=='hard-support'));assert.ok(g.state!=='won'||g.result.stars<3,'support must affect '+spec.id);}
});
test('Hard references tolerate final-action jitter and delayed play still offers actual wins',()=>{
 for(const spec of SPIDER_LEVELS.slice(10)){
 for(const jitter of [-3,0,3]){const actions=spec.solution.actions.map((a,i)=>({...a,tick:Math.max(0,a.tick+(i===spec.solution.actions.length-1?jitter:0))})).sort((a,b)=>a.tick-b.tick);const g=run(spec,actions);assert.equal(g.state,'won',spec.id+' jitter'+jitter);assert.equal(g.result.stars,3,spec.id+' jitter'+jitter);}
 const delayed=spec.solution.actions.map(a=>({...a,tick:a.tick+12}));const g=run(spec,delayed);assert.equal(g.state,'won',spec.id+' delay0.2s');
 }
});
test('V2 historical full/partial stays valid and Hard pause freezes moving targets and star timers',async()=>{
 for(const id of [11,21,31,41,50]){assert.equal((await replayOld(OLD[id-1].solution.actions,id)).score,3);assert.equal((await replayEarlyExit('spider-web-master-v2',[],id,30)).completed,false);assert.equal((await replayEarlyExit(SPIDER_RULES,[],id,30)).completed,false);const g=new SpiderPuzzle(id);g.start();g.step();g.pause();const before=JSON.stringify([g.tick,g.targets,g.stars,g.objects]);for(let i=0;i<100;i++)g.step();assert.equal(JSON.stringify([g.tick,g.targets,g.stars,g.objects]),before);}
});
test('PostgreSQLV3board merges V1/V2/V3 best-per-level without duplicates or invented completion',async t=>{
 const db=await createTestDatabase(),server=await createBuggo({database:db,supabaseAuth:null});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));const base='http://127.0.0.1:'+server.address().port;
 const users=[];for(const name of ['earlier','later'])users.push((await db.query('INSERT INTO users(google_sub,handle,name) VALUES($1,$1,$1) RETURNING id',[name])).rows[0].id);let serial=0;
 async function save(user,level,score,at,rules,completed=true){const id='hard-fixture-'+(++serial);await db.query('INSERT INTO rounds(id,visitor_hash,started_by,seed,started_at,rules,game_id) VALUES($1,$2,$3,$4,$5,$6,$7)',[id,'fixture',user,level,at-1,rules,'spider-web-master']);await db.query('INSERT INTO scores(round_id,user_id,score,caught,played_at,game_id,level,duration_ms,perfect,completed) VALUES($1,$2,$3,1,$4,$5,$6,1000,false,$7)',[id,user,score,at,'spider-web-master',level,completed]);}
 const [a,b]=users;await save(a,11,3,10,'spider-web-master-v1');await save(a,11,2,20,'spider-web-master-v2');await save(a,11,1,30,SPIDER_RULES);await save(a,12,3,40,SPIDER_RULES);await save(b,11,3,50,SPIDER_RULES);await save(b,12,3,60,SPIDER_RULES);
 const board=async rules=>(await(await fetch(base+'/api/leaderboard?game=spider-web-master&rules='+rules+'&period=all')).json()).entries;
 const before=await board(SPIDER_RULES);assert.deepEqual(before.map(r=>[r.name,r.levels,r.score]),[['earlier',2,6],['later',2,6]]);await save(a,11,2,90,SPIDER_RULES);assert.deepEqual(await board(SPIDER_RULES),before);await save(a,13,2,100,SPIDER_RULES,false);const after=await board(SPIDER_RULES);assert.equal(after[0].levels,2);assert.equal(after[0].score,8);assert.deepEqual((await board('spider-web-master-v2')).map(r=>[r.name,r.levels,r.score]),[['earlier',1,3]]);assert.equal((await db.query('SELECT COUNT(*)::int AS n FROM scores')).rows[0].n,serial);
});
