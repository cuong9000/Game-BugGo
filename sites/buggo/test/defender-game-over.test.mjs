import test from 'node:test';
import assert from 'node:assert/strict';
import {gameOverMarkup} from '../public/home-defender/game-over.js';

test('defeat result shows completed waves rather than the active wave',()=>{
 const html=gameOverMarkup({score:184,wave:2,completed:1},10);
 assert.match(html,/>1 MÀN<\/strong>/);
 assert.doesNotMatch(html,/>2 MÀN|1\/10/);
 assert.match(html,/>184<\/b>/);
 assert.deepEqual([...html.matchAll(/data-defender="([^"]+)"/g)].map(match=>match[1]),['restart','exit','ranking']);
 assert.match(html,/TRÒ CHƠI KẾT THÚC/);assert.match(html,/THOÁT GAME/);assert.match(html,/game-popup-3d--forest/);
 assert.equal((html.match(/forest-result-summary/g)||[]).length,1);
 assert.match(html,/game-over-header-mosquito-v1\.webp/);assert.doesNotMatch(html,/<canvas|data-popup-mascot/);
 assert.doesNotMatch(html,/TIẾP TỤC|Xếp hạng|data-popup-close/);
 assert.doesNotMatch(html,/data-save|Kỷ lục|Pet|sinh tồn|Về ngôi nhà|kẻ địch/);
});

test('losing the first wave reports zero completed without counting the active wave',()=>{
 const html=gameOverMarkup({score:0,wave:1,completed:0},12);
 assert.match(html,/>0 MÀN<\/strong>/);assert.doesNotMatch(html,/0\/12/);
 assert.match(html,/data-result-score aria-label="0 điểm">0/);
});
