import test from 'node:test';
import assert from 'node:assert/strict';
import {ResourceCounter,interpolateCounter} from '../public/home-defender/resource-counter.js';

test('Home Defender crystal and score counters use distinct filled art and numeric capsules',()=>{
 const crystal=ResourceCounter({kind:'crystal',value:45}),score=ResourceCounter({kind:'score',value:1200});
 assert.match(crystal,/data-defender-coins>45<\/b>/);
 assert.match(score,/data-defender-score>1200<\/b>/);
 assert.match(crystal,/#b977ed/);
 assert.match(score,/#ffd749/);
 for(const html of [crystal,score]){
  assert.match(html,/<svg class="defender-resource-art"/);
  assert.doesNotMatch(html,/<button|<small|emoji|\+<\/button>/);
 }
 assert.throws(()=>ResourceCounter({kind:'unknown'}),RangeError);
});

test('counter interpolation reaches targets smoothly in both directions',()=>{
 assert.deepEqual([0,.25,.5,.75,1].map(progress=>interpolateCounter(0,1200,progress)),[0,694,1050,1181,1200]);
 const spend=[0,.25,.5,.75,1].map(progress=>interpolateCounter(75,20,progress));
 assert.equal(spend[0],75);assert.equal(spend.at(-1),20);
 assert.ok(spend.every((value,index)=>index===0||value<=spend[index-1]));
});
