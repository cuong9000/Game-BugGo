import test from 'node:test';
import assert from 'node:assert/strict';
import {waveTimerState,CountdownProgressBar} from '../public/framework/game-hud-timer.js';
import {ResourceCounter,ScoreCounter} from '../public/framework/game-hud-resource.js';
import {SharedGameHUD} from '../public/framework/shared-game-hud.js';

test('shared countdown keeps each game duration and warning thresholds',()=>{
 assert.equal(waveTimerState({currentWave:1,totalWaves:10,timeRemaining:120,waveDuration:120}).progress,1);
 assert.equal(waveTimerState({currentWave:1,totalWaves:10,timeRemaining:42,waveDuration:120}).urgency,'warning');
 assert.equal(waveTimerState({currentWave:1,totalWaves:10,timeRemaining:18,waveDuration:120}).urgency,'critical');
 assert.equal(waveTimerState({currentWave:1,totalWaves:10,timeRemaining:0,waveDuration:120}).progress,0);
 const html=CountdownProgressBar({timeRemaining:45,waveDuration:45,indicatorKind:'level',currentLevel:2});
 assert.match(html,/data-game-countdown/);
 assert.match(html,/aria-valuemax="45"/);
 assert.match(html,/data-defender-time[^>]*>45s</);
 assert.match(html,/Lv\.<\/small><b[^>]*>2</);
});

test('shared counters render numeric scores and game-specific resource values',()=>{
 assert.match(ScoreCounter({value:123}),/data-defender-resource="score"/);
 assert.match(ScoreCounter({value:123}),/>123<\/b>/);
 assert.match(ResourceCounter({kind:'cargo',value:'2/30'}),/>2\/30<\/b>/);
 assert.match(ResourceCounter({kind:'life',value:3}),/data-defender-resource="life"/);
});

test('untimed games render resources without inventing a countdown',()=>{
 const html=SharedGameHUD({score:0,resources:[{kind:'food',value:1}],level:3});
 assert.match(html,/data-defender-resource="score"/);
 assert.match(html,/data-defender-resource="food"/);
 assert.match(html,/Lv\.3/);
 assert.doesNotMatch(html,/data-game-countdown/);
});
