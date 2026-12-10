import assert from 'node:assert/strict';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
async function enter(page,query){await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await page.route('**/api/scores',r=>r.abort());await page.goto('http://127.0.0.1:4173/'+query);await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const s=page.locator('[data-house-surface]');await s.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await s.focus();for(const k of ['ArrowLeft','ArrowUp','Enter'])await page.keyboard.press(k);await page.locator('[data-spider=start]').waitFor();}
async function project(page,point){return page.evaluate(p=>{const r=document.querySelector('.hub-surface canvas').getBoundingClientRect(),b=JSON.parse(document.querySelector('.spider-game').dataset.bounds),a=r.width/r.height,t=Math.tan(39*Math.PI/360),d=Math.max((b.maxY-b.minY)*.52/.76/2,((b.maxX-b.minX)*.52/2+.18)/a)/t+.5-.10;return [r.left+r.width/2+(p[0]-(b.minX+b.maxX)/2)*.52/(d*t*a)*r.width/2,r.top+r.height/2-(p[1]-(b.minY+b.maxY)/2)*.52/(d*t)*r.height/2];},point);}
try{
 for(const query of ['?developer=1&physics=1','?developer=1','?physics=1']){
  const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[],requests=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>requests.push(r.url()));await enter(p,query);
  const debug=query.includes('developer=1&physics=1');
  if(debug){await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.physicsDebug==='active');const stats=JSON.parse(await p.locator('.spider-game').getAttribute('data-physics-stats'));assert.ok(stats.anchors&&stats.bodies&&stats.trajectoryPoints&&stats.segments<=4096);await p.screenshot({path:'reports/spider-task-03/debug-overlay.png'});
   await p.locator('[data-spider=start]').click();await p.waitForFunction(()=>Number(document.querySelector('.spider-game')?.dataset.spiderTick)>10);await p.keyboard.press('KeyR');await p.waitForFunction(()=>Number(document.querySelector('.spider-game')?.dataset.spiderTick)<8);results.push({debugEnabled:true,resetKey:true,stats});
  }else{assert.equal(await p.locator('.spider-game').getAttribute('data-physics-debug'),null);assert.equal(requests.some(u=>u.endsWith('/physics-debug.js')),false);results.push({query,debugDisabled:true,noDebugDownload:true});}
  if(query==='?developer=1'){
   await p.locator('[data-spider=start]').click();await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing');await p.waitForTimeout(80);const a=await project(p,[-1,5.4]),b=await project(p,[1,5.4]);await p.mouse.move(...a);await p.mouse.down();
   await p.evaluate(({a,b})=>{const input=document.querySelector('.spider-input'),sample=new PointerEvent('pointermove',{clientX:b[0],clientY:b[1],pointerId:1,pointerType:'mouse'}),event=new PointerEvent('pointermove',{bubbles:true,cancelable:true,clientX:a[0],clientY:a[1],pointerId:1,pointerType:'mouse'});Object.defineProperty(event,'getCoalescedEvents',{value:()=>[sample]});input.dispatchEvent(event);},{a,b});await p.mouse.up();await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='won');assert.equal(await p.locator('.spider-game').getAttribute('data-spider-stars'),'3');results.push({coalescedLoopSwipe:true,stars:3});
  }
  // Ready/result hide Home; restart/start first, then use the floating gameplay Home.
  if(await p.locator('[data-spider=restart]').isVisible())await p.locator('[data-spider=restart]').click();
  else if(await p.locator('[data-spider=start]').isVisible())await p.locator('[data-spider=start]').click();
  await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing');await p.locator('.hub-home').click();await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');assert.equal(await p.locator('canvas').count(),1);assert.deepEqual(errors,[]);await p.close();
 }
 await writeFile('reports/spider-task-03/debug-input-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
