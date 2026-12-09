import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{for(const file of ['classic.html','arena-engine.html']){
 const p=await browser.newPage(),errors=[];await p.route('**/favicon.ico',r=>r.fulfill({status:204,body:''}));p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await p.addInitScript(()=>{crypto.getRandomValues=array=>{array.fill(42);return array;};let seed=123;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);});
 await p.goto('http://127.0.0.1:4173/'+file+'?arena=1&progression=1',{waitUntil:'networkidle'});
 const states=await p.evaluate(()=>{const g=window.buggoArena,read=()=>({state:g.state,score:g.score,remaining:g.remaining,elapsed:g.elapsed,level:g.level,targets:g.targets.map(t=>({x:t.x,y:t.y,kind:t.kind}))}),out=[read()];g.start();g.advance(.5);out.push(read());const t=g.targets[0];g.aim(t.x,t.y);g.advance(.5);out.push(read());g.pause();g.advance(2);out.push(read());g.resume();g.advance(1);out.push(read());g.advance(80);out.push(read());g.start();out.push(read());return out;});assert.deepEqual(errors,[]);results.push({file,states,errors});await p.close();
}assert.deepEqual(results[0].states,results[1].states);await writeFile('reports/game-loading/engine-parity.json',JSON.stringify(results,null,2));console.log(JSON.stringify({equivalent:true,states:results[0].states.length,errors:[]}));}finally{await browser.close();}
