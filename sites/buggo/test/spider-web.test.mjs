import test from 'node:test';
import assert from 'node:assert/strict';
import {SpiderPuzzle} from '../public/spider/engine.js';
import {FIRST_WEB} from '../public/spider/levels.js';

test('First Web has five distinct authored puzzles',()=>{
 assert.equal(FIRST_WEB.length,5);
 assert.deepEqual(FIRST_WEB.map(level=>level.ropes.length),[1,2,2,3,3]);
 assert.ok(FIRST_WEB[4].obstacles?.length);
 assert.notDeepEqual(FIRST_WEB[1].target,FIRST_WEB[2].target);
});

test('swipe intersects a live rope, then cannot cut it twice',()=>{
 const game=new SpiderPuzzle(1);game.start();
 assert.deepEqual(game.cutStroke([-1,5.4],[1,5.4]),['a']);
 assert.deepEqual(game.cutStroke([-1,5.4],[1,5.4]),[]);
 assert.equal(game.cuts,1);
 assert.equal(game.trace.length,1);
});

test('pause freezes physics and restart restores all attempt state',()=>{
 const game=new SpiderPuzzle(1);game.start();game.cut('a');game.step();const old=[game.x,game.y,game.tick];
 assert.equal(game.pause(),true);for(let i=0;i<100;i++)game.step();assert.deepEqual([game.x,game.y,game.tick],old);
 assert.equal(game.resume(),true);game.step();assert.equal(game.tick,old[2]+1);
 game.restart();assert.equal(game.state,'playing');assert.equal(game.tick,0);assert.equal(game.cuts,0);assert.equal(game.ropes[0].cut,false);
});

for(let level=1;level<=5;level++)test(`level ${level} has a physical 3-star solution`,()=>{
 const game=new SpiderPuzzle(level);game.start();
 if(level===1)game.cut('a');
 else if(level===3)game.cut('b');
 else {game.cut('a');if(level>=4)game.cut('b');}
 for(let tick=0;tick<240&&game.state==='playing';tick++){
  if(tick===25&&level>1)game.cut(level===3?'a':level===2?'b':'c');
  game.step();assert.ok(Number.isFinite(game.x)&&Number.isFinite(game.y));
 }
 assert.equal(game.state,'won');assert.deepEqual(game.result,{stars:3,cuts:game.spec.optimalCuts,perfect:true});
 assert.equal(game.events.filter(event=>event.type==='star').length,3);
});

test('wrong cut can lose and does not grant saved stars',()=>{
 const game=new SpiderPuzzle(2);game.start();game.cut('a');game.cut('b');
 for(let tick=0;tick<240&&game.state==='playing';tick++)game.step();
 assert.equal(game.state,'lost');assert.equal(game.result,null);
});
