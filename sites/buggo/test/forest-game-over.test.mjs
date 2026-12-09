import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GAME_OVER_ART,forestGameOverMarkup,createForestResult} from '../public/framework/forest-game-over.js';

for(const key of Object.keys(GAME_OVER_ART))test(key+' result has its own real artwork, dynamic score and no Home button',async()=>{
 const art=await readFile(new URL('../public'+GAME_OVER_ART[key],import.meta.url));assert.equal(art.subarray(0,4).toString(),'RIFF');
 const html=forestGameOverMarkup({gameKey:key,score:73,metricText:'2 MÀN'});assert.match(html,/>73<\/b>/);assert.match(html,/>2 MÀN<\/strong>/);assert.ok(html.includes(GAME_OVER_ART[key]));assert.match(html,/TRÒ CHƠI KẾT THÚC/);
 assert.deepEqual([...html.matchAll(/data-result-action="([^"]+)"/g)].map(m=>m[1]),key==='spider'?['restart','exit']:['restart','exit','ranking']);assert.doesNotMatch(html,/data-\w+="home"|<canvas|data-popup-close/);
});
test('result metrics are escaped, zero is preserved and specialized actions are explicit',()=>{
 const html=forestGameOverMarkup({gameKey:'spider',score:0,value:'0/3',label:'SAO THU THẬP',metricText:'<script>bad</script>',extra:{text:'BẢN ĐỒ',icon:'map'}});assert.match(html,/>0\/3<\/b>/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);assert.match(html,/data-result-action="extra"/);assert.throws(()=>forestGameOverMarkup({gameKey:'missing'}));
 assert.equal(new Set(Object.values(GAME_OVER_ART)).size,6);
});

test('Spider keeps exactly Replay, Exit and Map with no ranking control',()=>{
 const html=forestGameOverMarkup({gameKey:'spider',score:0,extra:{text:'BẢN ĐỒ',icon:'map'}});
 assert.deepEqual([...html.matchAll(/data-result-action="([^"]+)"/g)].map(m=>m[1]),['restart','exit','extra']);
 assert.match(html,/BẢN ĐỒ/);assert.doesNotMatch(html,/XẾP HẠNG|forest-result-auxiliary/);
});
function fixture(){
 const controller=new AbortController(),classes=new Set(),attrs=new Map(),button={dataset:{resultAction:'exit'},disabled:false};let handler;
 const root={addEventListener(type,callback){if(type==='click')handler=callback;}},card={innerHTML:'',dataset:{},contains:b=>b===button,classList:{toggle(key,on){on?classes.add(key):classes.delete(key);}},toggleAttribute(key,on){on?attrs.set(key,''):attrs.delete(key);},setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),querySelectorAll:()=>[button],querySelector:()=>null};
 const event={target:{closest:()=>button},preventDefault(){},stopImmediatePropagation(){}};
 return {root,card,controller,click:()=>handler(event)};
}
test('double Exit waits for the existing save once and navigates once',async()=>{
 const f=fixture();let resolveSave,waits=0,exits=0;const saved=new Promise(resolve=>{resolveSave=resolve;});
 createForestResult({root:f.root,card:f.card,gameKey:'ant',signal:f.controller.signal,reduced:()=>true,beforeAction:()=>{waits++;return saved;},onExit:()=>{exits++;}});
 const first=f.click(),second=f.click();assert.equal(waits,1);assert.equal(exits,0);resolveSave();await Promise.all([first,second]);assert.equal(exits,1);f.controller.abort();
});
test('unmount while save is pending cancels late result navigation',async()=>{
 const f=fixture();let resolveSave,exits=0;const saved=new Promise(resolve=>{resolveSave=resolve;});
 createForestResult({root:f.root,card:f.card,gameKey:'roach',signal:f.controller.signal,reduced:()=>true,beforeAction:()=>saved,onExit:()=>{exits++;}});
 const pending=f.click();f.controller.abort();resolveSave();await pending;assert.equal(exits,0);
});

test('Ranking invokes its own callback and never restarts or exits the game',async()=>{
 const f=fixture();let rankings=0,restarts=0,exits=0;
 createForestResult({root:f.root,card:f.card,gameKey:'mouse',signal:f.controller.signal,reduced:()=>true,onRanking:()=>{rankings++;},onRestart:()=>{restarts++;},onExit:()=>{exits++;}});
 // Reuse the fixture-owned button so containment and double-click guards are exercised.
 f.card.querySelectorAll()[0].dataset.resultAction='ranking';
 await f.click();assert.equal(rankings,1);assert.equal(restarts,0);assert.equal(exits,0);f.controller.abort();
});
