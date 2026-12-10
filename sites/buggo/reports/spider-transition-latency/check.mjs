import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/spider-transition-latency',{recursive:true});
try{for(const mobile of [false,true])for(const offline of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[],rounds=[],scores=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/api/me',r=>r.fulfill({json:{user:{id:'latency-fixture',name:'QA'},googleEnabled:true}}));
 await p.route('**/api/rounds',async r=>{const data=r.request().postDataJSON(),record={id:'round-'+data.level,level:data.level,start:Date.now()};rounds.push(record);await new Promise(resolve=>setTimeout(resolve,4000));record.response=Date.now();await r.fulfill({status:offline?503:200,json:offline?{error:'Fixture offline'}:{id:record.id}}).catch(()=>{});});
 await p.route('**/api/scores',async r=>{scores.push({...r.request().postDataJSON(),at:Date.now()});await r.fulfill({json:{rank:1}});});
 await p.goto('http://127.0.0.1:4173/?developer=1');
 await p.evaluate(async()=>{const {SpiderPuzzle}=await import('/spider/engine.js'),start=SpiderPuzzle.prototype.start;SpiderPuzzle.prototype.start=function(...args){if(this.level<=2){const g=this,step=g.step;g.step=function(...a){for(const input of g.spec.solution.actions)if(input.tick===g.tick)g[input.kind](input.id);return step.apply(g,a);};}return start.apply(this,args);};});
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();for(const key of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(key);await p.locator('[data-spider=start]').waitFor();
 let t=Date.now();await p.locator('[data-spider=start]').click();await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing');const startMs=Date.now()-t;assert.ok(startMs<1000,'start '+startMs);
 const nextTimes=[];for(let id=1;id<=2;id++){
  await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='won');t=Date.now();await p.locator('[data-spider=next]').click();await p.waitForFunction(id=>document.querySelector('.spider-game')?.dataset.spiderLevel===String(id+1)&&document.querySelector('.spider-game')?.dataset.spiderState==='playing',id);const elapsed=Date.now()-t;nextTimes.push(elapsed);assert.ok(elapsed<1000,'next '+elapsed);assert.equal(await p.locator('.spider-overlay').isVisible(),false);
 }
 await p.screenshot({path:`reports/spider-transition-latency/${mobile?'mobile':'desktop'}-${offline?'offline':'slow'}-level3.png`});
 if(!offline){await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderTick>'0');for(let i=0;i<60&&scores.length<2;i++)await p.waitForTimeout(100);assert.equal(scores.length,2);for(const level of [1,2]){const score=scores.find(x=>x.id==='round-'+level),round=rounds.find(x=>x.level===level);assert.ok(score);assert.ok(score.at>=round.response);assert.ok(score.trace.length>0);}assert.deepEqual([...new Set(scores.map(x=>x.id))].sort(),['round-1','round-2']);}
 else{await p.waitForTimeout(4200);assert.equal(scores.length,0);assert.equal(await p.locator('.spider-game').getAttribute('data-spider-level'),'3');}
 assert.deepEqual(errors,[]);results.push({mobile,offline,roundDelayMs:4000,startMs,nextTimes,scoreIds:scores.map(x=>x.id),errors});console.log(JSON.stringify(results.at(-1)));await p.close();
}await writeFile('reports/spider-transition-latency/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
