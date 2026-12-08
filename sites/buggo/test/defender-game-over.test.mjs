import test from 'node:test';
import assert from 'node:assert/strict';
import {gameOverMarkup} from '../public/home-defender/game-over.js';

test('defeat result shows completed waves rather than the active wave',()=>{
 const html=gameOverMarkup({score:184,wave:2,completed:1},10);
 assert.match(html,/>1\/10<\/b>/);
 assert.doesNotMatch(html,/>2\/10/);
 assert.match(html,/>184<\/b>/);
 assert.deepEqual([...html.matchAll(/data-defender="([^"]+)"/g)].map(match=>match[1]),['restart','ranking']);
 assert.doesNotMatch(html,/data-save|Kỷ lục|Pet|sinh tồn|Về ngôi nhà|kẻ địch/);
});

test('losing the first wave reports zero completed and uses the configured total',()=>{
 const html=gameOverMarkup({score:0,wave:1,completed:0},12);
 assert.match(html,/>0\/12<\/b>/);
 assert.match(html,/data-result-score aria-label="0 điểm">0/);
});
