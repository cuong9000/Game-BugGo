import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MosquitoGame,MOSQUITO_CONFIG,replayMosquito} from '../public/mosquito/engine.js';

const start=seed=>{const game=new MosquitoGame(seed);game.state='playing';game.player.x=0;game.player.z=.15;return game;};

test('mosquito points remain pending until the player escapes the target',()=>{
 const game=start(1);game.command({kind:'feed',down:true});for(let i=0;i<30;i++)game.step();
 assert.ok(game.pending>=14);assert.equal(game.score,0);
 game.command({kind:'feed',down:false});assert.equal(game.score,0);
 game.command({kind:'move',x:0,z:1});for(let i=0;i<25;i++)game.step();
 assert.equal(game.score,Math.floor(game.spec.rate));assert.equal(game.visits,1);assert.equal(game.pending,0);
 game.step();assert.equal(game.visits,1);
});

test('alert multiplier and hand attack discard pending score on hit',()=>{
 const game=start(2);game.command({kind:'feed',down:true});
 for(let i=0;i<150&&game.life===3;i++)game.step();
 assert.equal(game.life,2);assert.equal(game.score,0);assert.equal(game.pending,0);
 assert.equal(game.target.active,false);
});

test('leaving during a hand telegraph commits risk reward and perfect escape once',()=>{
 const game=start(3);game.command({kind:'feed',down:true});
 for(let i=0;i<120;i++)game.step();
 assert.ok(game.target.alert>=85&&game.target.alert<100);assert.ok(game.hand&&!game.hand.resolved);
 const pending=Math.floor(game.pending);
 game.command({kind:'feed',down:false});game.command({kind:'move',x:0,z:1});game.command({kind:'dash'});
 for(let i=0;i<35;i++)game.step();
 assert.equal(game.life,3);assert.equal(game.score,Math.round(pending*3)+100);
 assert.equal(game.perfectEscapes,1);
});

test('pause freezes alert, pending score and timer; game over rejects controls',()=>{
 const game=start(4);game.command({kind:'feed',down:true});game.step();
 const tick=game.tick,alert=game.target.alert,pending=game.pending;
 game.state='paused';for(let i=0;i<90;i++)game.step();
 assert.equal(game.tick,tick);assert.equal(game.target.alert,alert);assert.equal(game.pending,pending);
 game.state='playing';for(let i=0;i<Math.round(MOSQUITO_CONFIG.seconds/MOSQUITO_CONFIG.step)+1;i++)game.step();
 assert.equal(game.state,'over');const score=game.score;game.command({kind:'dash'});assert.equal(game.score,score);
});

test('server replay reproduces a complete round and rejects forged commands',()=>{
 const game=new MosquitoGame(7);game.state='playing';
 game.command({kind:'target',x:0,z:.15});
 while(game.state==='playing'){
  if(game.tick===40)game.command({kind:'feed',down:true});
  if(game.tick===70){game.command({kind:'feed',down:false});game.command({kind:'move',x:0,z:1});}
  game.step();game.events.length=0;
 }
 const result=replayMosquito(game.trace,7);
 assert.equal(result.score,game.score);assert.equal(result.level,game.level);
 assert.equal(replayMosquito([{tick:0,kind:'feed',down:'yes'}],7),null);
 assert.equal(replayMosquito([{tick:0,kind:'move',x:Infinity,z:0}],7),null);
});
