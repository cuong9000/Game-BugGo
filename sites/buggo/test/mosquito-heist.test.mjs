import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MosquitoHeist,HEIST_CONFIG,replayMosquitoHeist} from '../public/mosquito/heist-engine.js';

const near=seed=>{const game=new MosquitoHeist(seed);game.state='playing';game.player.x=0;game.player.y=2.1;game.player.z=1.25;return game;};
const land=game=>{game.command({kind:'feed',down:true});for(let i=0;i<12;i++)game.step();assert.equal(game.player.mode,'Feeding');};

test('flight supports three axes, hovering and room/bed collision',()=>{
 const game=new MosquitoHeist(1);game.state='playing';
 game.command({kind:'move',x:1,y:1,z:-1});for(let i=0;i<120;i++)game.step();
 assert.ok(game.player.x>0&&game.player.y>2.2&&game.player.z<3.6);
 assert.ok(game.player.x<=HEIST_CONFIG.bounds.x&&game.player.y<=HEIST_CONFIG.bounds.yMax);
 game.command({kind:'move',x:0,y:0,z:0});const y=game.player.y;for(let i=0;i<60;i++)game.step();
 assert.ok(Math.abs(game.player.y-y)<.4);
 game.player.x=0;game.player.y=.7;game.player.z=0;game.step();assert.ok(game.player.y>=1.55);
});

test('landing moves toward a surface and pending points commit only after active escape',()=>{
 const game=near(2),initialZ=game.player.z;
 game.command({kind:'feed',down:true});game.step();assert.ok(game.player.z<initialZ&&game.player.z>game.spec.z);
 for(let i=0;i<11;i++)game.step();assert.equal(game.player.mode,'Feeding');
 for(let i=0;i<30;i++)game.step();assert.ok(game.pending>0);assert.equal(game.score,0);
 game.command({kind:'feed',down:false});assert.equal(game.player.mode,'Escape');assert.equal(game.score,0);
 game.command({kind:'move',x:0,y:1,z:1});for(let i=0;i<30;i++)game.step();
 assert.ok(game.score>0);assert.equal(game.visits,1);assert.equal(game.pending,0);
});

test('released landing cancels without score and a hand hit discards unconfirmed points',()=>{
 const cancel=near(3);cancel.command({kind:'feed',down:true});cancel.step();cancel.command({kind:'feed',down:false});
 assert.notEqual(cancel.player.mode,'Feeding');assert.equal(cancel.pending,0);
 const hit=near(4);land(hit);for(let i=0;i<150&&hit.life===3;i++)hit.step();
 assert.equal(hit.life,2);assert.equal(hit.score,0);assert.equal(hit.pending,0);
});

test('high-alert escape requires dodging the hand and awards Perfect Escape once',()=>{
 const game=near(5);land(game);for(let i=0;i<120;i++)game.step();
 assert.ok(game.alert>=85&&game.alert<100);const pending=Math.floor(game.pending);
 game.command({kind:'feed',down:false});game.command({kind:'move',x:0,y:1,z:1});game.command({kind:'dash'});
 for(let i=0;i<35;i++)game.step();
 assert.equal(game.life,3);assert.equal(game.score,Math.round(pending*3)+100);assert.equal(game.perfectEscapes,1);
});

test('global alert rises during feeding, hiding lowers it, and blood capacity stops pending points',()=>{
 const game=near(6);land(game);const initial=game.globalAlert;
 for(let i=0;i<30;i++)game.step();assert.ok(game.globalAlert>initial);
 game.pending=HEIST_CONFIG.capacity-.1;game.step();
 assert.equal(game.pending,HEIST_CONFIG.capacity);
 assert.equal(game.events.filter(event=>event.type==='full').length,1);
 for(let i=0;i<8;i++)game.step();assert.equal(game.events.filter(event=>event.type==='full').length,1);
 const alert=game.globalAlert;game.discard();game.player.mode='Hide';game.player.x=-6.5;game.player.y=2;game.player.z=3.8;
 for(let i=0;i<30;i++)game.step();assert.ok(game.globalAlert<alert);
});

test('pause freezes movement and alerts; seeded replay verifies a full round',()=>{
 const game=new MosquitoHeist(7);game.state='playing';game.command({kind:'move',x:0,y:0,z:-1});
 for(let i=0;i<25;i++)game.step();game.command({kind:'move',x:0,y:0,z:0});game.command({kind:'feed',down:true});
 for(let i=0;i<42;i++)game.step();game.command({kind:'feed',down:false});game.command({kind:'move',x:0,y:1,z:1});
 const tick=game.tick,position={...game.player},pending=game.pending;game.state='paused';for(let i=0;i<60;i++)game.step();
 assert.equal(game.tick,tick);assert.equal(game.player.z,position.z);assert.equal(game.pending,pending);
 game.state='playing';while(game.state==='playing')game.step();assert.ok(game.score>0);
 const result=replayMosquitoHeist(game.trace,7);assert.equal(result.score,game.score);assert.equal(result.level,game.level);
 assert.equal(replayMosquitoHeist([{tick:0,kind:'move',x:Infinity,y:0,z:0}],7),null);
});
