import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {replayEarlyExit} from '../early-exit-replay.mjs';
import {createBuggo} from '../server.mjs';
import {createTestDatabase} from '../test-support/database.mjs';
import {spiderLeaderboardQuery} from '../spider-leaderboard.mjs';
import {Colony,ANT_RULES} from '../public/ants/engine.js';
import {RoachRunner,ROACH_RUNNER_RULES} from '../public/cockroach/runner-engine.js';
import {HomeDefender,DEFENDER_RULES} from '../public/home-defender/engine.js';
import {CombatRacing} from '../public/mouse/combat-racing.js';
import {CHEESE_RACING_RULES} from '../public/mouse/combat-racing.js';
import {PROGRESSION_RULES} from '../public/gameplay/levels.js';
import {createProgression} from '../public/gameplay/progression.js';
import {SPIDER_RULES,SpiderPuzzle} from '../public/spider/engine.js';
import {SPIDER_LEVELS} from '../public/spider/levels.js';
import {replaySolution} from '../public/spider/physics.js';

test('early exits replay exact current tick for all six games and reject forged commands',async()=>{
 for(const [rules,Engine,caught] of [[ANT_RULES,Colony,'delivered'],[ROACH_RUNNER_RULES,RoachRunner,'collected'],[DEFENDER_RULES,HomeDefender,'kills'],[CHEESE_RACING_RULES,CombatRacing,'picked']]){
  const game=new Engine(123);if(game.start)game.start();else game.state='playing';
  for(let i=0;i<90;i++)game.step();
  const result=await replayEarlyExit(rules,[],123,90);assert.deepEqual(result,{score:game.score,level:game.level,caught:game[caught],seconds:game.time,completed:false});
  assert.equal(await replayEarlyExit(rules,[{tick:0,kind:'invent',score:999}],123,90),null);
 }
 const gecko=createProgression(123);gecko.step(90);
 assert.equal((await replayEarlyExit(PROGRESSION_RULES,{ticks:90,shots:[]},123,90)).score,gecko.score);
 assert.equal(await replayEarlyExit(PROGRESSION_RULES,{ticks:91,shots:[]},123,90),null);
 assert.equal(await replayEarlyExit(PROGRESSION_RULES,{ticks:90,shots:[],score:999},123,90),null);
 for(const endTick of [-1,1.5,NaN,216001])assert.equal(await replayEarlyExit(ROACH_RUNNER_RULES,[],123,endTick),null);
 assert.equal(await replayEarlyExit(ANT_RULES,[{tick:0,kind:'move',x:0,z:0,score:999}],123,90),null);
 assert.equal(await replayEarlyExit(DEFENDER_RULES,[{tick:0,kind:'buy',index:0}],123,90),null);
 assert.equal(await replayEarlyExit(ROACH_RUNNER_RULES,[{tick:91,kind:'jump'}],123,90),null);
 assert.equal(await replayEarlyExit('home-defender-v5',[],123,90),null);
 assert.deepEqual(await replayEarlyExit(SPIDER_RULES,[],1,0),{score:0,level:1,caught:0,seconds:0,perfect:false,completed:false});
 const solved=replaySolution(SPIDER_LEVELS[0]).game;assert.equal(solved.state,'won');
 const actual=await replayEarlyExit(SPIDER_RULES,solved.trace,1,solved.tick);assert.equal(actual.completed,true);assert.equal(actual.score,solved.result.stars);
 assert.equal(await replayEarlyExit(SPIDER_RULES,solved.trace,1,solved.tick+1),null);
});

function partialSpider(){
 const g=new SpiderPuzzle(1);g.start();const actions=SPIDER_LEVELS[0].solution.actions;let index=0;
 while(g.state==='playing'&&g.tick<1200){while(actions[index]?.tick===g.tick){const c=actions[index++];g[c.kind](c.id);}g.step();
  if(g.state==='playing'&&g.stars.some(s=>s.collected))return g;
 }
 throw Error('Expected solution fixture to collect stars before winning');
}

test('authenticated early-exit endpoint validates wall time, browser, forged trace and preserves first saved result',async t=>{
 let now=100000;const database=await createTestDatabase(),server=await createBuggo({database,clock:()=>now,supabaseAuth:null});
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const token='a'.repeat(64),hash=createHash('sha256').update(token).digest('hex');
 const user=(await database.query("INSERT INTO users(google_sub,handle,name) VALUES('early','early','Early') RETURNING id")).rows[0].id;
 await database.query('INSERT INTO logins(token_hash,user_id,expires_at) VALUES($1,$2,$3)',[hash,user,99999999]);
 let cookies='buggo_login='+token;const base='http://127.0.0.1:'+server.address().port;
 async function post(path,data,cookie=cookies){const r=await fetch(base+'/api/'+path,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(data)});for(const c of r.headers.getSetCookie())cookies+='; '+c.split(';')[0];return {status:r.status,data:await r.json()};}
 const opened=await post('rounds',{gameId:'spider-web-master',rules:SPIDER_RULES,level:1}),g=partialSpider();
 const payload={id:opened.data.id,trace:g.trace,endTick:g.tick,score:999999,completed:true,perfect:true};
 assert.equal((await post('scores',payload,'')).status,401);
 assert.equal((await post('scores',payload,'buggo_login='+token)).status,403);
 const ant=await post('rounds',{gameId:'ant-colony',rules:ANT_RULES});
 await database.query('UPDATE rounds SET seed=123 WHERE id=$1',[ant.data.id]);
 assert.equal((await post('scores',{id:ant.data.id,trace:[],endTick:90})).status,422);now+=3000;
 const antSaved=await post('scores',{id:ant.data.id,trace:[],endTick:90,score:999999});assert.equal(antSaved.status,200);assert.equal(antSaved.data.durationMs,3000);assert.ok(antSaved.data.score<999999);
 assert.equal((await post('scores',{id:ant.data.id,trace:[]})).status,422);now+=150000;
 const antComplete=await post('scores',{id:ant.data.id,trace:[]});assert.equal(antComplete.status,200);assert.equal(antComplete.data.completed,true);assert.ok(antComplete.data.score>=antSaved.data.score);
 assert.equal((await post('scores',{...payload,trace:[{tick:0,kind:'cut',id:'fake'}]})).status,422);
 await database.exec('SET ROLE buggo_backend');
 let saved;try{saved=await post('scores',payload);}finally{await database.exec('RESET ROLE');}
 assert.equal(saved.status,200);assert.equal(saved.data.completed,false);assert.equal(saved.data.perfect,false);assert.equal(saved.data.score,g.stars.filter(s=>s.collected).length);
 assert.deepEqual((await post('scores',{id:opened.data.id,trace:[],endTick:0})).data,saved.data);
 let q=spiderLeaderboardQuery(0,'spider-web-master',SPIDER_RULES,user),rows=(await database.query(q.statement,q.parameters)).rows;assert.equal(rows[0].levels,0);assert.equal(rows[0].score,saved.data.score);
 // A lost response may let the client resume. The same verified provisional round can finish once.
 assert.equal((await post('scores',{...payload,trace:[{tick:0,kind:'cut',id:'forged'}]})).status,422);
 const resumedWin=replaySolution(SPIDER_LEVELS[0]).game;
 await database.exec('SET ROLE buggo_backend');
 let resumed;try{resumed=await post('scores',{id:opened.data.id,trace:resumedWin.trace});}finally{await database.exec('RESET ROLE');}
 assert.equal(resumed.status,200);assert.equal(resumed.data.completed,true);assert.equal(resumed.data.score,3);
 assert.deepEqual((await post('scores',{id:opened.data.id,trace:[],endTick:0})).data,resumed.data);
 assert.equal((await database.query('SELECT COUNT(*)::int AS n FROM scores WHERE round_id=$1',[opened.data.id])).rows[0].n,1);
 const wonRound=await post('rounds',{gameId:'spider-web-master',rules:SPIDER_RULES,level:1});now+=30000;
 const won=replaySolution(SPIDER_LEVELS[0]).game,complete=await post('scores',{id:wonRound.data.id,trace:won.trace});assert.equal(complete.status,200);assert.equal(complete.data.completed,true);
 rows=(await database.query(q.statement,q.parameters)).rows;assert.equal(rows[0].levels,1);assert.equal(rows[0].score,3);
 assert.equal((await database.query('SELECT COUNT(*)::int AS n FROM scores')).rows[0].n,3);
 now+=7200001;const expired=await post('rounds',{gameId:'ant-colony',rules:ANT_RULES});now+=7200001;
 assert.equal((await post('scores',{id:expired.data.id,trace:[],endTick:0})).status,422);
});

test('Spider SQL best partial stars never stack, invent completions or move earliest ties',async t=>{
 const db=await createTestDatabase(),server=await createBuggo({database:db,supabaseAuth:null});t.after(()=>server.closeDatabase());
 const user=(await db.query("INSERT INTO users(google_sub,handle,name) VALUES('sql','sql','SQL') RETURNING id")).rows[0].id;
 async function save(id,score,completed,at){await db.query('INSERT INTO rounds(id,visitor_hash,started_by,seed,started_at,rules,game_id) VALUES($1,$2,$3,1,0,$4,$5)',[id,'fixture',user,SPIDER_RULES,'spider-web-master']);await db.query('INSERT INTO scores(round_id,user_id,score,caught,played_at,game_id,level,duration_ms,completed) VALUES($1,$2,$3,0,$4,$5,1,0,$6)',[id,user,score,at,'spider-web-master',completed]);}
 await save('partial1',3,false,10);await save('complete',1,true,20);await save('partial2',3,false,30);
 const q=spiderLeaderboardQuery(0,'spider-web-master',SPIDER_RULES,user),rows=(await db.query(q.statement,q.parameters)).rows;assert.equal(rows[0].score,3);assert.equal(rows[0].levels,1);assert.equal(rows[0].perfects,0);
 await db.query("UPDATE scores SET completed=false WHERE round_id='complete'");assert.equal((await db.query(q.statement,q.parameters)).rows[0].levels,0);
});

test('unmigrated hosted schema keeps completed Spider scores and rankings but explicitly refuses partial save',async t=>{
 const database=await createTestDatabase();await database.exec('DROP POLICY buggo_incomplete_score_update ON scores; ALTER TABLE scores DROP COLUMN completed');
 let now=100000;const server=await createBuggo({database,clock:()=>now,supabaseAuth:null});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const token='b'.repeat(64),hash=createHash('sha256').update(token).digest('hex');
 const user=(await database.query("INSERT INTO users(google_sub,handle,name) VALUES('old','old','Old') RETURNING id")).rows[0].id;
 await database.query('INSERT INTO logins(token_hash,user_id,expires_at) VALUES($1,$2,$3)',[hash,user,99999999]);
 let cookie='buggo_login='+token;const base='http://127.0.0.1:'+server.address().port;
 async function post(path,data){const r=await fetch(base+'/api/'+path,{method:'POST',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(data)});for(const c of r.headers.getSetCookie())cookie+='; '+c.split(';')[0];return {status:r.status,data:await r.json()};}
 const partial=await post('rounds',{gameId:'spider-web-master',rules:SPIDER_RULES,level:1});now+=30000;
 const g=partialSpider(),refused=await post('scores',{id:partial.data.id,trace:g.trace,endTick:g.tick});assert.equal(refused.status,503);assert.match(refused.data.error,/012/);
 assert.equal((await database.query('SELECT COUNT(*)::int AS n FROM scores')).rows[0].n,0);
 const full=await post('rounds',{gameId:'spider-web-master',rules:SPIDER_RULES,level:1});now+=30000;
 const won=replaySolution(SPIDER_LEVELS[0]).game,saved=await post('scores',{id:full.data.id,trace:won.trace});assert.equal(saved.status,200);assert.equal(saved.data.completed,true);
 const board=await (await fetch(base+'/api/leaderboard?game=spider-web-master&rules='+SPIDER_RULES)).json();assert.equal(board.entries[0].levels,1);assert.equal(board.entries[0].score,3);
 const ant=await post('rounds',{gameId:'ant-colony',rules:ANT_RULES});now+=30000;
 const antRefused=await post('scores',{id:ant.data.id,trace:[],endTick:90});assert.equal(antRefused.status,503);assert.match(antRefused.data.error,/012/);
 assert.equal((await database.query("SELECT COUNT(*)::int AS n FROM information_schema.columns WHERE table_name='scores' AND column_name='completed'")).rows[0].n,0);
});
