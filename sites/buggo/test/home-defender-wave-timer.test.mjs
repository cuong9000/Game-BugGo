import test from 'node:test';
import assert from 'node:assert/strict';
import {WAVE_SECONDS} from '../public/home-defender/config.js';
import {HomeDefender} from '../public/home-defender/engine.js';
import {WaveTimerBar,waveTimerState} from '../public/home-defender/wave-timer-bar.js';

test('WaveTimerBar maps each 45-second wave to a reverse meter and warning colors',()=>{
 const props={currentWave:2,totalWaves:WAVE_SECONDS.length,waveDuration:WAVE_SECONDS[1]};
 const full=waveTimerState({...props,timeRemaining:45});
 const middle=waveTimerState({...props,timeRemaining:22.5});
 const warning=waveTimerState({...props,timeRemaining:13.5});
 const critical=waveTimerState({...props,timeRemaining:2.25});
 const empty=waveTimerState({...props,timeRemaining:0});
 assert.deepEqual([full.progress,middle.progress,warning.progress,critical.progress,empty.progress],[1,.5,.3,.05,0]);
 assert.deepEqual([full.urgency,middle.urgency,warning.urgency,critical.urgency,empty.urgency],['normal','normal','warning','critical','critical']);
 assert.match(WaveTimerBar({...props,timeRemaining:45}),/role="progressbar"[^>]*aria-valuemax="45" aria-valuenow="45"/);
 assert.match(WaveTimerBar({...props,timeRemaining:45}),/data-defender-wave>2\/10/);
});

test('the meter starts full, decreases with engine ticks, reaches zero and resets at the next wave',()=>{
 const game=new HomeDefender(55);game.start();game.spawnEdge=()=>{};
 const progress=()=>waveTimerState({currentWave:game.wave,totalWaves:10,timeRemaining:game.waveRemaining,waveDuration:WAVE_SECONDS[game.wave-1]}).progress;
 assert.equal(progress(),1);
 for(let i=0;i<30;i++)game.step();
 assert.ok(progress()<1&&progress()>.9);
 game.waveTick=WAVE_SECONDS[0]*30-1;game.waveRemaining=1/30;game.step();
 assert.equal(progress(),0);
 if(game.state==='levelup')game.upgrade(0);
 assert.equal(game.state,'shop');
 assert.equal(game.nextWave(),true);
 assert.equal(game.wave,2);
 assert.equal(progress(),1);
 assert.equal(game.waveRemaining,WAVE_SECONDS[1]);
});
