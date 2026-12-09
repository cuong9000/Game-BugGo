import test from 'node:test';
import assert from 'node:assert/strict';
import {createGamePreloader} from '../public/framework/game-preload.js';
test('warmup deduplicates imports and artwork without mounting a game',async()=>{
 let loads=0,imports=0,images=0,mounts=0;
 const game={id:'hungry-gecko',status:'active',load:async()=>{loads++;return {preload:async()=>{imports++;},mount:()=>mounts++};}};
 const preload=createGamePreloader({decode:async src=>{assert.ok(src.endsWith('gecko-ready-fast-v1.webp'));images++;}});
 const one=preload(game);assert.equal(preload(game),one);await one;await preload(game);
 assert.deepEqual({loads,imports,images,mounts},{loads:1,imports:1,images:1,mounts:0});
});
test('failed warmup can retry and inactive games are not fetched',async()=>{
 let tries=0;const game={id:'mouse-smash',status:'active',load:async()=>{if(++tries===1)throw Error('network');return{};}};
 const preload=createGamePreloader({decode:async()=>{}});await assert.rejects(preload(game));await preload(game);assert.equal(tries,2);
 await preload({...game,id:'future',status:'coming-soon'});assert.equal(tries,2);
});
