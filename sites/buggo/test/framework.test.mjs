import {test} from 'node:test';
import assert from 'node:assert/strict';
import {games,gameForRoom,gameForScore} from '../public/framework/registry.js';
import {mountRegisteredGame} from '../public/framework/session.js';

test('registry preserves existing six room IDs and isolates canonical score IDs',()=>{
 assert.equal(games.length,6);
 assert.equal(new Set(games.map(game=>game.roomId)).size,6);
 assert.equal(gameForRoom('hungry-gecko')?.gameId,'hungry-gecko');
 assert.equal(gameForRoom('ant-smash')?.gameId,'ant-colony');
 assert.equal(gameForScore('ant-colony')?.roomId,'ant-smash');
 assert.equal(gameForRoom('ninja-cat')?.status,'active');
 assert.equal(gameForRoom('crazy-fly')?.gameId,'home-defender');
 assert.equal(gameForRoom('crazy-fly')?.status,'active');
 assert.equal(gameForRoom('mouse-smash')?.gameId,'cheese-heist');
 assert.equal(gameForRoom('mouse-smash')?.status,'active');
 assert.equal(gameForRoom('jumping-box')?.gameId,'spider-web-master');
 assert.equal(gameForRoom('jumping-box')?.status,'active');
 assert.ok(games.filter(game=>game.status==='active').every(game=>typeof game.load==='function'));
});

test('game session delegates pause and releases an active module once',async()=>{
 const controller=new AbortController();let pauses=0,disposals=0;
 const stop=await mountRegisteredGame({status:'active',load:async()=>({mount:async()=>{
  const cleanup=()=>{disposals++;};cleanup.pause=()=>{pauses++;};return cleanup;
 }})},{signal:controller.signal});
 stop.pause();assert.equal(pauses,1);
 controller.abort();stop();stop.pause();
 assert.equal(disposals,1);assert.equal(pauses,1);
});

test('aborting during a lazy import prevents a late game mount',async()=>{
 const controller=new AbortController();let resolveLoad,mounts=0;
 const pending=mountRegisteredGame({status:'active',load:()=>new Promise(resolve=>{resolveLoad=resolve;})},
  {signal:controller.signal});
 controller.abort();resolveLoad({mount:()=>{mounts++;return ()=>{};}});
 assert.equal(await pending,null);assert.equal(mounts,0);
});
