import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createBuggo} from '../server.mjs';
import {createTestDatabase} from '../test-support/database.mjs';
import {fakeSupabase} from '../test-support/supabase-fixture.mjs';
import {SPIDER_LEVELS as legacyLevels} from '../public/spider/legacy-v1/levels.js';
import {replaySolution} from '../public/spider/legacy-v1/physics.js';
import {SPIDER_RULES} from '../public/spider/engine.js';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/levels.js';
import {replaySolution as currentSolution} from '../public/spider/physics.js';

test('pending v1 Spider round saves once and ranks correctly using frozen historical config',async t=>{
 let now=Date.parse('2026-12-09T06:00:00Z');const provider=fakeSupabase(),database=await createTestDatabase();
 const server=await createBuggo({database,clock:()=>now,supabaseAuth:provider.serverAuth});server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;provider.connect(base);const cookies=new Map();
 function saveCookies(response){for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0];cookies.set(pair.split('=')[0],pair);}}
 async function request(path,method='GET',data){const response=await fetch(base+'/api/'+path,{method,headers:{cookie:[...cookies.values()].join('; '),...(data?{'content-type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});saveCookies(response);return {status:response.status,data:await response.json()};}
 const login=await fetch(base+'/api/auth/google',{redirect:'manual'});saveCookies(login);
 const callback=await fetch(provider.grant(login.headers.get('location'),{id:'7a8b9840-b06c-460e-a9db-d217676b6371',sub:'spider-schema-player',name:'Người chơi Nhện',picture:'https://example.test/spider.png'}),{redirect:'manual',headers:{cookie:[...cookies.values()].join('; ')}});assert.equal(callback.status,302);saveCookies(callback);
 const opened=await request('rounds','POST',{gameId:'spider-web-master',rules:'spider-web-master-v1',level:1});assert.equal(opened.status,200);
 const game=replaySolution(legacyLevels[0]).game;assert.equal(game.state,'won');
  now+=Math.ceil(game.time*1000)+1000;
  const saved=await request('scores','POST',{id:opened.data.id,trace:game.trace,score:999999});assert.equal(saved.status,200);assert.equal(saved.data.score,3);assert.equal(saved.data.level,1);
  assert.deepEqual((await request('scores','POST',{id:opened.data.id,trace:game.trace})).data,saved.data);
  const ranking=await request('leaderboard?game=spider-web-master&rules=spider-web-master-v1&period=all');assert.equal(ranking.status,200);assert.equal(ranking.data.entries.length,1);assert.equal(ranking.data.entries[0].levels,1);assert.equal(ranking.data.entries[0].score,3);
  await loadAllChapters();const modernRound=await request('rounds','POST',{gameId:'spider-web-master',rules:SPIDER_RULES,level:2});assert.equal(modernRound.status,200);
  const modern=currentSolution(SPIDER_LEVELS[1]).game;now+=Math.ceil(modern.time*1000)+1000;const modernSaved=await request('scores','POST',{id:modernRound.data.id,trace:modern.trace,score:999999});assert.equal(modernSaved.status,200);assert.equal(modernSaved.data.score,3);assert.equal(modernSaved.data.perfect,true);
  assert.deepEqual((await request('scores','POST',{id:modernRound.data.id,trace:modern.trace})).data,modernSaved.data);
  const merged=await request(`leaderboard?game=spider-web-master&rules=${SPIDER_RULES}&period=all`);assert.equal(merged.data.entries.length,1);assert.equal(merged.data.entries[0].levels,2);assert.equal(merged.data.entries[0].score,6);
  assert.equal((await request('leaderboard?game=spider-web-master&rules=spider-web-master-v1&period=all')).data.entries[0].levels,1);
});
