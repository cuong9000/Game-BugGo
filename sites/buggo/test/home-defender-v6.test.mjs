import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeDefender,DEFENDER_RULES} from '../public/home-defender/engine-v6.js';
import {HomeDefender as DefenderV5,DEFENDER_RULES as V5_RULES} from '../public/home-defender/engine-v5.js';
import {WAVE_SECONDS} from '../public/home-defender/config-v6.js';
import {GameplayBalanceConfig,spawnInterval,spawnPace} from '../public/home-defender/gameplay-balance-config-v6.js';
import {GameplayBalanceConfig as OLD,spawnInterval as oldInterval,spawnPace as oldPace} from '../public/home-defender/gameplay-balance-config-v5.js';

test('V6 ends a normal wave exactly at 45s, pauses correctly and resets the next wave',()=>{
 assert.equal(DEFENDER_RULES,'home-defender-v6');assert.deepEqual(WAVE_SECONDS,Array(10).fill(45));
 const g=new HomeDefender(7);g.spawnEdge=()=>{};g.start();for(let n=0;n<30;n++)g.step();assert.equal(g.waveRemaining,44);g.pause();for(let n=0;n<60;n++)g.step();assert.equal(g.waveRemaining,44);g.resume();
 while(g.waveTick<45*30-1)g.step();assert.equal(g.state,'playing');g.step();assert.equal(g.state,'shop');assert.equal(g.completed,1);assert.equal(g.waveRemaining,0);g.nextWave();assert.equal(g.wave,2);assert.equal(g.waveRemaining,45);
});
test('V5 keeps 60s while V6 retains health, economy and the same per-second spawn cadence',()=>{
 assert.equal(V5_RULES,'home-defender-v5');const old=new DefenderV5(7);old.spawnEdge=()=>{};old.start();for(let n=0;n<45*30;n++)old.step();assert.equal(old.state,'playing');assert.equal(old.waveRemaining,15);
 for(const [key,value]of Object.entries(OLD))if(key!=='waveSeconds')assert.deepEqual(GameplayBalanceConfig[key],value,key);
 for(let wave=1;wave<=10;wave++){assert.equal(spawnPace(wave),oldPace(wave));assert.equal(spawnInterval(wave),oldInterval(wave));}
});
