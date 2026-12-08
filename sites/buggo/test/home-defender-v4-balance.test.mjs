import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender,DEFENDER_RULES,replayHomeDefender} from '../public/home-defender/engine-v4.js';
import {HomeDefender as DefenderV3,DEFENDER_RULES as V3_RULES,replayHomeDefender as replayV3} from '../public/home-defender/engine-v3.js';
import {GameplayBalanceConfig,enemyScore,spawnInterval} from '../public/home-defender/gameplay-balance-config-v4.js';

function countWaveSpawns(Engine,wave){
 const game=new Engine(35);game.start();game.player.invulnerable=Infinity;
 let count=0;game.spawnEdge=()=>{count++;};
 for(let current=1;current<=wave;current++){
  while(game.state==='playing')game.step();
  if(current<wave)assert.equal(game.nextWave(),true);
 }
 return count;
}

test('V4 spawns about twice as often throughout the 60-second wave and preserves the enemy cap',()=>{
 assert.equal(DEFENDER_RULES,'home-defender-v4');assert.equal(V3_RULES,'home-defender-v3');
 assert.equal(GameplayBalanceConfig.spawnMultiplier,2);
 for(const wave of [1,5,9]){
  const current=countWaveSpawns(HomeDefender,wave),previous=countWaveSpawns(DefenderV3,wave);
  assert.ok(current>=previous*1.9&&current<=previous*2.1,`Wave ${wave}: ${current} vs ${previous}`);
  assert.ok(Math.abs(spawnInterval(wave)*2-(Math.max(.38,1.5-wave*.11)*60/GameplayBalanceConfig.previousWaveSeconds[wave-1]))<1e-8);
 }
 const crowded=new HomeDefender(12);crowded.start();crowded.wave=9;crowded.weapons=[];crowded.player.invulnerable=Infinity;
 for(let tick=0;tick<1800;tick++){
  crowded.step();assert.ok(crowded.enemies.length+crowded.warnings.length<=75);
  crowded.events.length=0;
 }
});

test('V4 cuts enemy score and normal crystal income without fractional HUD currency',()=>{
 const game=new HomeDefender(2);game.start();game.spawnEdge=()=>{};
 for(let i=0;i<10;i++)game.damageEnemy(game.spawnEnemy('ant',i,0),100,'electric');
 assert.equal(game.kills,10);assert.equal(game.score,10*enemyScore(10));
 assert.equal(game.crystals.length,4);assert.ok(game.crystals.every(item=>item.value===1));
 game.player.magnet=20;game.collectCrystals();assert.equal(game.coins,4);assert.equal(game.xp,2.4);
 const elite=game.spawnEnemy('ant',0,0,true);game.damageEnemy(elite,100,'electric');
 assert.equal(game.score,10*enemyScore(10)+enemyScore(10,true));
 assert.equal(game.crystals.at(-1).value,2);
 assert.equal(game.crystals.at(-1).xp,1.2);
 assert.throws(()=>enemyScore(NaN),RangeError);
});

test('V4 restarts with the same payout rhythm and V3 replay remains valid',()=>{
 const first=new HomeDefender(11);first.start();first.damageEnemy(first.spawnEnemy('ant',0,0),100,'electric');
 const restarted=new HomeDefender(11);restarted.start();restarted.damageEnemy(restarted.spawnEnemy('ant',0,0),100,'electric');
 assert.equal(first.crystals.length,1);assert.deepEqual(restarted.crystals,first.crystals);
 const old=new DefenderV3(7);old.start();
 for(let i=0;i<20000&&!['over','victory'].includes(old.state);i++){
  if(old.state==='playing')old.step();else if(old.state==='levelup')old.upgrade(0);else if(old.state==='shop')old.nextWave();old.events.length=0;
 }
 assert.ok(['over','victory'].includes(old.state));
 assert.equal(replayV3(old.trace,7)?.score,old.score);
 const current=new HomeDefender(7);current.start();
 for(let i=0;i<20000&&!['over','victory'].includes(current.state);i++){
  if(current.state==='playing')current.step();else if(current.state==='levelup')current.upgrade(0);else if(current.state==='shop')current.nextWave();current.events.length=0;
 }
 assert.ok(['over','victory'].includes(current.state));
 assert.equal(replayHomeDefender(current.trace,7)?.score,current.score);
});
