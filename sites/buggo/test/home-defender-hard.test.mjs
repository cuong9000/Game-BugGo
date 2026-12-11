import test from 'node:test';import assert from 'node:assert/strict';
import {HomeDefender,DEFENDER_RULES} from '../public/home-defender/engine.js';import {HomeDefender as Old,replayHomeDefender as oldReplay} from '../public/home-defender/engine-v6.js';
import {GameplayBalanceConfig,spawnInterval,enemyScore,enemyExperience} from '../public/home-defender/gameplay-balance-config.js';import {GameplayBalanceConfig as OLD,spawnInterval as oldInterval} from '../public/home-defender/gameplay-balance-config-v6.js';
import {WEAPONS,ENEMIES,BOSS_TYPES,ARENA,WAVE_SECONDS} from '../public/home-defender/config.js';import {WEAPONS as OLD_WEAPONS} from '../public/home-defender/config-v6.js';import {HARD_WAVES,waveDifficulty} from '../public/home-defender/hard-config.js';import {replayEarlyExit} from '../early-exit-replay.mjs';
test('hard density follows approved waves without changing duration, weapon stats or per-enemy economy',()=>{
 assert.equal(DEFENDER_RULES,'home-defender-v7');assert.deepEqual(HARD_WAVES.map(x=>x.density),[1,1,1.2,1.2,1.2,1.3,1.3,1.3,1.4,1.4]);assert.deepEqual(GameplayBalanceConfig,OLD);assert.deepEqual(WEAPONS,OLD_WEAPONS);assert.deepEqual(WAVE_SECONDS,Array(10).fill(45));
 for(let w=1;w<=10;w++)assert.ok(Math.abs(spawnInterval(w)*waveDifficulty(w).density-oldInterval(w))<1e-10);
});
test('normal, elite and boss receive gradual capped HP/speed only; damage/radius/armor untouched',()=>{
 for(let w=1;w<=10;w++)for(const elite of [false,true])for(const type of Object.keys(ENEMIES)){
 const a=new HomeDefender(3),b=new Old(3);a.wave=b.wave=w;const x=a.spawnEnemy(type,4,4,elite),y=b.spawnEnemy(type,4,4,elite),c=waveDifficulty(w);
 assert.equal(x.maxHp,Math.round(ENEMIES[type].hp*(1+Math.min(1.2,(w-1)*.09))*(elite?2.8:1)*c.health));assert.equal(x.speed,y.speed*c.speed);for(const key of ['damage','radius','elite'])assert.equal(x[key],y[key]);if(w<4)assert.deepEqual(x,y);}
 assert.equal(waveDifficulty(10).health,1.2);assert.equal(waveDifficulty(10).speed,1.1);
 const a=new HomeDefender(3),b=new Old(3);a.wave=b.wave=10;a.spawnBoss();b.spawnBoss();assert.equal(a.boss.maxHp,Math.round(b.boss.maxHp*1.2));assert.equal(a.boss.damage,b.boss.damage);assert.equal(a.boss.speed,b.boss.speed*1.1);
});
test('actual scheduled spawn requests rise at hard waves and warnings respect object budget',()=>{
 for(let w=1;w<=10;w++){const counts=[];for(const E of [Old,HomeDefender]){const g=new E(9);g.wave=w;g.start();g.spawnTimer=.6;let count=0;g.spawnEdge=()=>count++;g.updateEnemies=()=>{};g.updateBoss=()=>{};g.updateWeapons=()=>{};g.updatePet=()=>{};for(let i=0;i<1350;i++)g.step();counts.push(count);assert.equal(g.waveRemaining,0);}if(w<3)assert.equal(counts[0],counts[1]);else assert.ok(counts[1]>counts[0]);}
 const g=new HomeDefender(1);g.wave=9;for(let i=0;i<100;i++)g.spawnEdge();assert.ok(g.warnings.length<=ARENA.maxEnemies);
});
test('v6 full and partial replay remains valid; hard first wave identical for same input',async()=>{
 const a=new HomeDefender(7),b=new Old(7);a.start();b.start();for(let i=0;i<300;i++){if(a.state==='playing')a.step();if(b.state==='playing')b.step();}assert.equal(a.score,b.score);assert.deepEqual(a.player,b.player);
 const result=await replayEarlyExit('home-defender-v6',[],7,b.tick);assert.equal(result.score,b.score);while(b.state==='playing')b.step();if(b.state==='levelup')b.upgrade(0);if(b.state==='shop')b.nextWave();while(b.state==='playing')b.step();if(b.state==='over')assert.equal(oldReplay(b.trace,7).score,b.score);
});
