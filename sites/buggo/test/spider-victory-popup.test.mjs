import test from 'node:test';
import assert from 'node:assert/strict';
import {victoryStars} from '../public/spider/victory-popup.js';
for(const stars of [0,1,2,3])test(`victory title shows ${stars} earned stars and ${3-stars} silver stars`,()=>{
 const html=victoryStars(stars);
 assert.equal((html.match(/class="spider-victory-star is-earned"/g)||[]).length,stars);
 assert.equal((html.match(/class="spider-victory-star is-empty"/g)||[]).length,3-stars);
 assert.match(html,new RegExp(`Đạt ${stars} trên 3 sao`));
});
