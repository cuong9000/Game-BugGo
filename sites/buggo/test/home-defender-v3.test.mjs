import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender,replayHomeDefender,DEFENDER_RULES} from '../public/home-defender/engine-v3.js';
import {HomeDefender as PreviousHomeDefender,replayHomeDefender as replayV2,DEFENDER_RULES as V2_RULES} from '../public/home-defender/engine-v2.js';
import {WAVE_SECONDS,PET_LEVEL_XP} from '../public/home-defender/config-v3.js';
import {GameplayBalanceConfig,enemyExperience,spawnInterval} from '../public/home-defender/gameplay-balance-config-v3.js';
import {geckoStage} from '../public/home-defender/gecko-evolution-config.js';

function companion(level){const game=new HomeDefender(71);game.start();game.state='shop';game.coins=100;game.shop=[{type:'pet',id:'pet',cost:6,rarity:'common'}];
 assert.equal(game.buy(0),true);game.state='playing';game.spawnEdge=()=>{};game.player.invulnerable=Infinity;
 game.pet.level=level;game.pet.weapon.level=level;game.pet.range=geckoStage(level).range;return game;}

test('all ten waves last 60 seconds while spawn pacing prevents threefold early-wave farming',()=>{
 assert.deepEqual(WAVE_SECONDS,Array(10).fill(60));
 assert.equal(GameplayBalanceConfig.experienceFactor,.6);
 assert.ok(spawnInterval(1)>4&&spawnInterval(1)<4.3);
 const game=new HomeDefender(1);game.start();game.spawnEdge=()=>{};game.weapons=[];game.player.invulnerable=Infinity;
 for(let i=0;i<1799;i++)game.step();assert.equal(game.state,'playing');assert.ok(game.waveRemaining>0&&game.waveRemaining<.04);
 game.step();assert.equal(game.state,'shop');assert.equal(game.waveRemaining,0);
 game.nextWave();assert.equal(game.waveRemaining,60);
});

test('EXP is reduced without reducing crystals or score, and tougher insects yield more EXP',()=>{
 const game=new HomeDefender(2);game.start();
 const weak=game.spawnEnemy('ant',0,0),strong=game.spawnEnemy('cockroach',1,0);
 game.damageEnemy(weak,100,'electric');game.damageEnemy(strong,100,'electric');
 assert.equal(game.crystals.length,2);assert.equal(game.crystals[0].value,1);assert.equal(game.crystals[1].value,1);
 assert.equal(game.crystals[0].xp,.6);assert.equal(game.crystals[1].xp,.9);
 assert.ok(enemyExperience('cockroach',4)>enemyExperience('ant',4));
 assert.equal(game.score,10+18);game.player.magnet=4;game.collectCrystals();
 assert.equal(game.coins,2);assert.equal(game.xp,1.5);
});

test('Pet occupies one of six slots, can evolve only to level four, and can be removed',()=>{
 const game=companion(1);assert.equal(game.weapons.length,2);assert.equal(game.weapons.at(-1).type,'pet');
 game.state='shop';game.coins=100;for(let i=0;i<4;i++){game.shop=[{type:'weapon',id:'gun',cost:1,rarity:'common'}];assert.equal(game.buy(0),true);}
 assert.equal(game.weapons.length,6);game.shop=[{type:'weapon',id:'gun',cost:1,rarity:'common'}];assert.equal(game.buy(0),false);
 game.pet.xp=1000;game.syncPetEvolution();assert.equal(game.pet.level,4);assert.equal(game.pet.weapon.level,4);assert.equal(PET_LEVEL_XP.length,4);
 const petIndex=game.weapons.indexOf(game.pet.weapon),refund=game.resaleValue(petIndex);assert.equal(game.sell(petIndex),true);
 assert.equal(game.weapons.length,5);assert.equal(game.pet.owned,false);assert.equal(refund,3);
 const full=new HomeDefender(8);full.state='shop';full.coins=100;full.weapons=Array.from({length:6},()=>({type:'gun',level:1,cooldown:0}));full.shop=[{type:'pet',id:'pet',cost:6,rarity:'common'}];
 assert.equal(full.buy(0),false);assert.equal(full.coins,100);assert.equal(full.pet.owned,false);
});

test('four Gecko levels execute bite, mouth-led tongue, sonic AoE and unique tail hits',()=>{
 const bite=companion(1),prey=bite.spawnEnemy('cockroach',-.65,.5);
 for(let i=0;i<12;i++)bite.updatePet(1/30);
 assert.ok(prey.hp<prey.maxHp);assert.ok(bite.events.some(event=>event.type==='petSkill'&&event.skill==='bite'&&event.phase==='attack'));
 assert.equal(bite.events.some(event=>event.type==='tongue'),false);

 const tongue=companion(2),distant=tongue.spawnEnemy('cockroach',2,.5);
 for(let i=0;i<12;i++)tongue.updatePet(1/30);
 const prepare=tongue.events.findIndex(event=>event.type==='petSkill'&&event.phase==='prepare'),contact=tongue.events.findIndex(event=>event.type==='tongue');
 assert.ok(prepare>=0&&contact>prepare);assert.ok(distant.hp<distant.maxHp);

 const sonic=companion(3),cluster=[-1,0,1].map(x=>sonic.spawnEnemy('cockroach',x,1));
 for(let i=0;i<20;i++)sonic.updatePet(1/30);
 assert.equal(sonic.events.filter(event=>event.type==='petSkill'&&event.skill==='sonic'&&event.phase==='attack').length,1);
 assert.equal(cluster.filter(enemy=>enemy.hp<enemy.maxHp).length,3);

 const tail=companion(4),targets=Array.from({length:10},(_,i)=>tail.spawnEnemy('cockroach',tail.pet.x+Math.cos(i*Math.PI/5)*1.5,tail.pet.z+Math.sin(i*Math.PI/5)*1.5));
 for(let i=0;i<65;i++)tail.updatePet(1/30);
 const hits=tail.events.filter(event=>event.type==='petTailHit');
 assert.equal(hits.length,10);assert.equal(new Set(hits.map(event=>event.targetId)).size,10);
 assert.equal(targets.filter(enemy=>enemy.hp<enemy.maxHp).length,10);
 assert.equal(tail.events.filter(event=>event.type==='petSkill'&&event.phase==='return').length,1);
 const sparse=companion(4);for(let i=0;i<4;i++)sparse.spawnEnemy('cockroach',sparse.pet.x+Math.cos(i*Math.PI/2)*1.5,sparse.pet.z+Math.sin(i*Math.PI/2)*1.5);
 for(let i=0;i<65;i++)sparse.updatePet(1/30);
 assert.equal(sparse.events.filter(event=>event.type==='petTailHit').length,4);
 const mobile=companion(4);mobile.spawnEnemy('cockroach',mobile.pet.x+1.5,mobile.pet.z);
 for(let i=0;i<20&&mobile.pet.state!=='attack';i++)mobile.updatePet(1/30);
 assert.equal(mobile.pet.state,'attack');const oldX=mobile.pet.x;mobile.player.x+=5;mobile.updatePet(1/30);
 assert.ok(mobile.pet.x>oldX,'Pet continues following the player while its tail is in flight');
});

test('Pet critical damage is labelled and V2 saved traces remain replayable',()=>{
 const pet=companion(2);pet.player.critChance=1;pet.spawnEnemy('cockroach',2,.5);
 for(let i=0;i<12;i++)pet.updatePet(1/30);
 assert.equal(pet.events.find(event=>event.type==='damage'&&event.source==='pet')?.critical,true);
 assert.equal(DEFENDER_RULES,'home-defender-v3');assert.equal(V2_RULES,'home-defender-v2');
 const old=new PreviousHomeDefender(5);old.start();for(let i=0;i<16000&&old.state!=='over'&&old.state!=='victory';i++){
  if(old.state==='playing')old.step();else if(old.state==='levelup')old.upgrade(0);else if(old.state==='shop')old.nextWave();old.events.length=0;
 }
 assert.equal(replayV2(old.trace,5)?.score,old.score);
 assert.equal(replayHomeDefender([{tick:20001,kind:'move',x:0,z:0}],5),null);
});
