import test from 'node:test';
import assert from 'node:assert/strict';
import {GameButton3D,GamePopupAnimation,GamePopupHeader} from '../public/framework/game-popup.js';
test('popup components escape labels and use generic actions',()=>{
 assert.match(GamePopupHeader({title:'<title>'}),/&lt;title&gt;/);
 const button=GameButton3D({text:'Chơi lại',action:'restart',variant:'primary',disabled:true});
 assert.match(button,/data-popup-action="restart"/);assert.match(button,/disabled/);assert.doesNotMatch(button,/data-defender/);
});
test('exit blocks duplicate actions and cancels pending navigation',async()=>{
 let rejectMotion;
 const motion=GamePopupAnimation(),element={animate:()=>({finished:new Promise((resolve,reject)=>{rejectMotion=reject;}),cancel:()=>rejectMotion(Error('cancelled'))})};
 const first=motion.exit(element);assert.equal(await motion.exit(element),false);motion.cancel();assert.equal(await first,false);assert.equal(motion.busy,false);
});
test('reduced motion skips exit and respects aborted navigation',async()=>{
 const motion=GamePopupAnimation({reduced:()=>true}),controller=new AbortController();controller.abort();
 assert.equal(await motion.exit(null,controller.signal),false);motion.cancel();assert.equal(await motion.exit(null,new AbortController().signal),true);
});
