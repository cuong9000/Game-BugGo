import test from 'node:test';
import assert from 'node:assert/strict';
import {createMapQuality} from '../public/spider/map-quality.js';

const run=(quality,seconds,fps)=>{for(let i=0;i<seconds*fps;i++)quality.sample(1/fps);};
test('map quality reduces load after sustained slow rendering and never goes below low',()=>{
 const quality=createMapQuality();run(quality,14,20);assert.equal(quality.tier,0);run(quality,20,15);assert.equal(quality.tier,0);
});
test('map quality ignores long tab suspension and recovers only after sustained fast rendering',()=>{
 const quality=createMapQuality({constrained:true});for(let i=0;i<20;i++)quality.sample(3);assert.equal(quality.tier,0);
 run(quality,5,60);assert.equal(quality.tier,0);run(quality,30,60);assert.equal(quality.tier,2);
});
test('ordinary mobile rendering stays at a balanced tier instead of oscillating',()=>{
 const quality=createMapQuality({mobile:true});run(quality,30,40);assert.equal(quality.tier,1);
});
