import test from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';
import {createTestDatabase} from '../test-support/database.mjs';
import {createBuggo} from '../server.mjs';
import {spiderLeaderboardQuery} from '../spider-leaderboard.mjs';
import {spiderRankingRow} from '../public/spider/leaderboard-row.js';
const GAME='spider-web-master',RULES='spider-web-master-v1';

test('PostgreSQL Spider ranks completed levels, then best stars, then first attainment; replays never stack or delay ties',async t=>{
 const database=await createTestDatabase(),server=await createBuggo({database,supabaseAuth:null});server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));});
 const base='http://127.0.0.1:'+server.address().port;
 const ids={};for(const name of ['more-levels','higher-stars','earlier','later','perfect-later','empty']){ids[name]=(await database.query('INSERT INTO users(google_sub,handle,name) VALUES($1,$1,$1) RETURNING id',[name])).rows[0].id;}
 let serial=0;
 async function save(name,level,stars,at,{perfect=false,game=GAME,rules=RULES}={}){
  const id='fixture-round-'+(++serial),user=ids[name];await database.query('INSERT INTO rounds(id,visitor_hash,started_by,seed,started_at,rules,game_id) VALUES($1,$2,$3,$4,$5,$6,$7)',[id,'fixture',user,level,at-1,rules,game]);
  await database.query('INSERT INTO scores(round_id,user_id,score,caught,played_at,game_id,level,duration_ms,perfect) VALUES($1,$2,$3,1,$4,$5,$6,1000,$7)',[id,user,stars,at,game,level,perfect]);
 }
 await save('more-levels',1,1,100);await save('more-levels',2,1,200);await save('more-levels',3,1,300);
 await save('higher-stars',1,3,400);await save('higher-stars',2,3,500);
 await save('earlier',1,1,10);await save('earlier',1,2,30);
 await save('later',1,2,40);
 await save('perfect-later',1,2,50,{perfect:true});
 // Worse and equal replays preserve the best stars and the time they were first earned.
 await save('earlier',1,1,70);await save('earlier',1,2,90,{perfect:true});
 // Wrong game/rules, zero stars and out-of-range levels cannot count as completions.
 await save('earlier',2,3,5,{game:'ant-colony',rules:'ant-colony-v1'});
 await save('earlier',2,3,5,{rules:'classic'});
 await save('earlier',51,3,5);await save('empty',1,0,5);
 const board=async()=>{const r=await fetch(base+'/api/leaderboard?game='+GAME+'&rules='+RULES+'&period=all');assert.equal(r.status,200);return (await r.json()).entries;};
 let entries=await board();assert.deepEqual(entries.map(e=>e.name),['more-levels','higher-stars','earlier','later','perfect-later']);
 assert.deepEqual(entries.map(e=>[e.levels,e.score]),[[3,3],[2,6],[1,2],[1,2],[1,2]]);
 assert.equal(entries[2].perfects,1);assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 await save('later',1,3,100);entries=await board();assert.deepEqual(entries.map(e=>e.name),['more-levels','higher-stars','later','earlier','perfect-later']);
 assert.equal(entries.find(e=>e.name==='later').levels,1);
 // An existing other-game high score continues through the unchanged ranking branch.
 const other=(await database.query('SELECT round_id FROM scores WHERE user_id=$1 AND game_id=$2',[ids.earlier,'ant-colony'])).rows[0];
 await database.query('INSERT INTO high_scores(user_id,game_id,rule_group,round_id,score,played_at) VALUES($1,$2,$3,$4,99,5)',[ids.earlier,'ant-colony','ant-colony-v1',other.round_id]);
 const ant=await (await fetch(base+'/api/leaderboard?game=ant-colony&rules=ant-colony-v1&period=all')).json();assert.equal(ant.entries[0].score,99);
 const q=spiderLeaderboardQuery(0,GAME,RULES,ids['perfect-later']),rows=(await database.query(q.statement,q.parameters)).rows;assert.equal(rows.find(e=>e.id===ids['perfect-later']).rank,5);
});
test('Spider row shows flag before completed levels and stars after the count under the name, without totals or Perfect Web',()=>{
 const html=spiderRankingRow({id:3,name:'<script>unsafe</script>',avatar:'leaf',rank:2,levels:3,score:9,perfects:2},3);
 assert.match(html,/ranking-levels[\s\S]*<svg[\s\S]*ranking-level-count">3<\/span>/);
 assert.match(html,/ranking-player[\s\S]*ranking-star-count">9<\/span><svg/);
 assert.ok(!html.includes('/50'));assert.ok(!html.includes('/150'));assert.ok(!html.includes('Perfect Web'));
 assert.match(html,/tag">Bạn/);assert.ok(!html.includes('<script>'));
});
