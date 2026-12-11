import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createTestDatabase} from '../test-support/database.mjs';
import {createBuggo} from '../server.mjs';
import {spiderLeaderboardQuery} from '../spider-leaderboard.mjs';
import {SPIDER_GAME,SPIDER_RULES,replaySpider} from '../public/spider/legacy-v2/engine.js';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/legacy-v2/levels.js';
import {replaySolution} from '../public/spider/physics.js';
import {SPIDER_RULES as V1,replaySpider as replayV1} from '../public/spider/legacy-v1/engine.js';
import {SPIDER_LEVELS as legacy} from '../public/spider/legacy-v1/levels.js';
await loadAllChapters();
test('v2 retains same game and level ids, verifies new chapter traces and preserves all historical v1 traces',async()=>{
 assert.equal(SPIDER_GAME,'spider-web-master');assert.equal(SPIDER_RULES,'spider-web-master-v2');
 for(const spec of SPIDER_LEVELS){const result=replaySolution(spec).game;assert.equal(result.state,'won');assert.equal(result.result.stars,3);assert.equal((await replaySpider(result.trace,spec.id)).score,3);}
 for(const spec of legacy){const game=replaySolution(spec).game;assert.equal((await replayV1(game.trace,spec.id)).score,3);}
});
test('PostgreSQL v2 board merges versions once per player/level, keeps best stars and original tie time',async t=>{
 const db=await createTestDatabase(),server=await createBuggo({database:db,supabaseAuth:null});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const users={};for(const name of ['legacy','new','mixed','later'])users[name]=(await db.query('INSERT INTO users(google_sub,handle,name) VALUES($1,$1,$1) RETURNING id',[name])).rows[0].id;
 let count=0;async function save(name,level,score,at,rules){const round='v2-fixture-'+(++count);await db.query('INSERT INTO rounds(id,visitor_hash,started_by,seed,started_at,rules,game_id) VALUES($1,$2,$3,$4,$5,$6,$7)',[round,'fixture',users[name],level,at-1,rules,SPIDER_GAME]);await db.query('INSERT INTO scores(round_id,user_id,score,caught,played_at,game_id,level,duration_ms,perfect) VALUES($1,$2,$3,1,$4,$5,$6,1000,false)',[round,users[name],score,at,SPIDER_GAME,level]);}
 await save('legacy',1,3,10,V1);await save('legacy',2,2,20,V1);
 await save('new',1,3,10,SPIDER_RULES);await save('new',2,3,30,SPIDER_RULES);
 await save('mixed',1,2,10,V1);await save('mixed',1,3,20,SPIDER_RULES);await save('mixed',2,2,40,V1);await save('mixed',2,1,80,SPIDER_RULES);await save('mixed',2,2,90,SPIDER_RULES);
 await save('later',1,3,50,SPIDER_RULES);await save('later',2,2,60,SPIDER_RULES);
 const base='http://127.0.0.1:'+server.address().port;
 const board=await(await fetch(base+'/api/leaderboard?game='+SPIDER_GAME+'&rules='+SPIDER_RULES+'&period=all')).json();
 assert.deepEqual(board.entries.map(e=>[e.name,e.levels,e.score]),[['new',2,6],['legacy',2,5],['mixed',2,5],['later',2,5]]);assert.equal(new Set(board.entries.map(e=>e.id)).size,4);
 const old=await(await fetch(base+'/api/leaderboard?game='+SPIDER_GAME+'&rules='+V1+'&period=all')).json();assert.deepEqual(old.entries.map(e=>e.name),['legacy','mixed']);assert.equal(old.entries.find(e=>e.name==='mixed').score,4);
 const query=spiderLeaderboardQuery(0,SPIDER_GAME,SPIDER_RULES,users.mixed),before=(await db.query(query.statement,query.parameters)).rows;
 await save('legacy',1,1,100,SPIDER_RULES);await save('legacy',1,3,110,SPIDER_RULES);assert.deepEqual((await db.query(query.statement,query.parameters)).rows,before);
 const scores=(await db.query('SELECT COUNT(*)::int AS count FROM scores')).rows[0].count;assert.equal(scores,count); // History preserved; query performs no data rewrite.
});
