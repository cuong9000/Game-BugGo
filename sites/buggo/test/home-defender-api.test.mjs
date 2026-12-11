import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createBuggo} from '../server.mjs';
import {createTestDatabase} from '../test-support/database.mjs';
import {fakeSupabase} from '../test-support/supabase-fixture.mjs';
import {DEFENDER_GAME,DEFENDER_RULES,HomeDefender} from '../public/home-defender/engine.js';
import {DEFENDER_RULES as PREVIOUS_RULES,HomeDefender as PreviousHomeDefender} from '../public/home-defender/engine-v1.js';
import {DEFENDER_RULES as V2_RULES,HomeDefender as DefenderV2} from '../public/home-defender/engine-v2.js';
import {DEFENDER_RULES as V3_RULES,HomeDefender as DefenderV3} from '../public/home-defender/engine-v3.js';
import {DEFENDER_RULES as V4_RULES,HomeDefender as DefenderV4} from '../public/home-defender/engine-v4.js';
import {DEFENDER_RULES as V6_RULES,HomeDefender as DefenderV6} from '../public/home-defender/engine-v6.js';
import {DEFENDER_RULES as V5_RULES,HomeDefender as DefenderV5} from '../public/home-defender/engine-v5.js';

test('Muỗi đột kích Google player score is replayed server-side and appears once on its leaderboard',async t=>{
 let now=Date.parse('2026-12-03T06:00:00Z');const provider=fakeSupabase(),database=await createTestDatabase();
 const server=await createBuggo({database,clock:()=>now,supabaseAuth:provider.serverAuth});server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;provider.connect(base);
 const cookies=new Map();
 async function request(path,method='GET',data){const response=await fetch(`${base}/api/${path}`,{method,headers:{cookie:[...cookies.values()].join('; '),...(data?{'content-type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
  for(const value of response.headers.getSetCookie()){const pair=value.split(';')[0];cookies.set(pair.split('=')[0],pair);}
  return {status:response.status,data:await response.json()};}
 const login=await fetch(`${base}/api/auth/google`,{redirect:'manual'});for(const value of login.headers.getSetCookie()){const pair=value.split(';')[0];cookies.set(pair.split('=')[0],pair);}
 const callback=await fetch(provider.grant(login.headers.get('location'),{id:'773e7137-a17e-484f-bf77-e8a2c44c0062',sub:'home-defender-player',name:'Người bảo vệ',picture:'https://example.test/avatar.png'}),{redirect:'manual',headers:{cookie:[...cookies.values()].join('; ')}});
 assert.equal(callback.status,302);for(const value of callback.headers.getSetCookie()){const pair=value.split(';')[0];cookies.set(pair.split('=')[0],pair);}
 const opened=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:DEFENDER_RULES});assert.equal(opened.status,200);
 const game=new HomeDefender(opened.data.seed);game.start();
 assert.equal(game.player.hp,50);assert.equal(game.player.maxHp,50);
 for(let i=0;i<20000&&game.state!=='over'&&game.state!=='victory';i++){
  if(game.state==='playing')game.step();else if(game.state==='levelup')game.upgrade(0);else if(game.state==='shop')game.nextWave();game.events.length=0;
 }
 assert.ok(['over','victory'].includes(game.state));
 assert.equal((await request('scores','POST',{id:opened.data.id,trace:game.trace})).status,422);
 now+=Math.ceil(game.time*1000)+1000;
 const saved=await request('scores','POST',{id:opened.data.id,trace:game.trace,score:999999});assert.equal(saved.status,200);
 assert.equal(saved.data.score,game.score);assert.equal(saved.data.gameId,DEFENDER_GAME);
 assert.deepEqual((await request('scores','POST',{id:opened.data.id,trace:game.trace})).data,saved.data);
 const ranking=await request(`leaderboard?game=${DEFENDER_GAME}&rules=${DEFENDER_RULES}&period=all`);
 assert.equal(ranking.status,200);assert.equal(ranking.data.entries.length,1);assert.equal(ranking.data.entries[0].name,'Người bảo vệ');
 assert.equal(ranking.data.entries[0].score,game.score);
 const tampered=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:DEFENDER_RULES});assert.equal(tampered.status,200);
 assert.equal((await request('scores','POST',{id:tampered.data.id,trace:[{tick:0,kind:'buy',index:0}]})).status,422);
 const v6Round=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:V6_RULES});assert.equal(v6Round.status,200);const v6=new DefenderV6(v6Round.data.seed);v6.start();
 for(let i=0;i<20000&&!['over','victory'].includes(v6.state);i++){if(v6.state==='playing')v6.step();else if(v6.state==='levelup')v6.upgrade(0);else if(v6.state==='shop')v6.nextWave();v6.events.length=0;}
 now+=Math.ceil(v6.time*1000)+1000;assert.equal((await request('scores','POST',{id:v6Round.data.id,trace:v6.trace})).status,200);
 const hardBoard=await request(`leaderboard?game=${DEFENDER_GAME}&rules=${DEFENDER_RULES}&period=all`),v6Board=await request(`leaderboard?game=${DEFENDER_GAME}&rules=${V6_RULES}&period=all`);assert.deepEqual(hardBoard.data.entries,v6Board.data.entries);assert.equal(hardBoard.data.entries.length,1);
 const previousRound=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:PREVIOUS_RULES});assert.equal(previousRound.status,200);
 const previous=new PreviousHomeDefender(previousRound.data.seed);previous.start();
 for(let i=0;i<16000&&previous.state!=='over'&&previous.state!=='victory';i++){
  if(previous.state==='playing')previous.step();else if(previous.state==='levelup')previous.upgrade(0);else if(previous.state==='shop')previous.nextWave();previous.events.length=0;
 }
 now+=Math.ceil(previous.time*1000)+1000;
 const oldScore=await request('scores','POST',{id:previousRound.data.id,trace:previous.trace});assert.equal(oldScore.status,200);assert.equal(oldScore.data.score,previous.score);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${PREVIOUS_RULES}&period=all`)).data.entries.length,1);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${DEFENDER_RULES}&period=all`)).data.entries.length,1);
 const v4Round=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:V4_RULES});assert.equal(v4Round.status,200);
 const v4=new DefenderV4(v4Round.data.seed);v4.start();assert.equal(v4.player.hp,100);
 for(let i=0;i<20000&&!['over','victory'].includes(v4.state);i++){if(v4.state==='playing')v4.step();else if(v4.state==='levelup')v4.upgrade(0);else if(v4.state==='shop')v4.nextWave();v4.events.length=0;}
 now+=Math.ceil(v4.time*1000)+1000;
 const v4Score=await request('scores','POST',{id:v4Round.data.id,trace:v4.trace});assert.equal(v4Score.status,200);assert.equal(v4Score.data.score,v4.score);
 const v5Round=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:V5_RULES});assert.equal(v5Round.status,200);
 const v5=new DefenderV5(v5Round.data.seed);v5.start();assert.equal(v5.waveRemaining,60);
 for(let i=0;i<20000&&!['over','victory'].includes(v5.state);i++){if(v5.state==='playing')v5.step();else if(v5.state==='levelup')v5.upgrade(0);else if(v5.state==='shop')v5.nextWave();v5.events.length=0;}
 now+=Math.ceil(v5.time*1000)+1000;
 const v5Score=await request('scores','POST',{id:v5Round.data.id,trace:v5.trace});assert.equal(v5Score.status,200);assert.equal(v5Score.data.score,v5.score);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${V5_RULES}&period=all`)).data.entries.length,1);
 const v2Round=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:V2_RULES});assert.equal(v2Round.status,200);
 const v2=new DefenderV2(v2Round.data.seed);v2.start();
 for(let i=0;i<16000&&v2.state!=='over'&&v2.state!=='victory';i++){
  if(v2.state==='playing')v2.step();else if(v2.state==='levelup')v2.upgrade(0);else if(v2.state==='shop')v2.nextWave();v2.events.length=0;
 }
 now+=Math.ceil(v2.time*1000)+1000;
 assert.equal((await request('scores','POST',{id:v2Round.data.id,trace:v2.trace})).status,200);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${V2_RULES}&period=all`)).data.entries.length,1);
 const v3Round=await request('rounds','POST',{gameId:DEFENDER_GAME,rules:V3_RULES});assert.equal(v3Round.status,200);
 const v3=new DefenderV3(v3Round.data.seed);v3.start();
 for(let i=0;i<20000&&v3.state!=='over'&&v3.state!=='victory';i++){
  if(v3.state==='playing')v3.step();else if(v3.state==='levelup')v3.upgrade(0);else if(v3.state==='shop')v3.nextWave();v3.events.length=0;
 }
 now+=Math.ceil(v3.time*1000)+1000;
 const v3Score=await request('scores','POST',{id:v3Round.data.id,trace:v3.trace});assert.equal(v3Score.status,200);
 assert.equal(v3Score.data.score,v3.score);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${V3_RULES}&period=all`)).data.entries.length,1);
 assert.equal((await request(`leaderboard?game=${DEFENDER_GAME}&rules=${DEFENDER_RULES}&period=all`)).data.entries.length,1);
});
