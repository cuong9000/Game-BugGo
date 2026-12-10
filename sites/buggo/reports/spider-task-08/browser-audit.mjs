import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.BUGGO_PLAYWRIGHT_PATH?pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.BUGGO_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
async function enter(page){await page.goto('http://127.0.0.1:4173/?developer=1');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();for(const key of['ArrowLeft','ArrowUp','Enter'])await page.keyboard.press(key);await page.locator('[data-spider-map]').waitFor({state:'visible'});}
async function choose(page,id){const panel=page.locator('[data-spider-map]');await panel.focus();await page.keyboard.press('Home');await page.waitForTimeout(450);for(let i=0;i<Math.round(Math.max(0,id-4)/2);i++)await page.keyboard.press('ArrowUp');await page.waitForTimeout(700);await panel.locator(`[data-spider-level="${id}"]`).click();await page.waitForFunction(id=>document.querySelector('.spider-game')?.dataset.spiderLevel===String(id)&&document.querySelector('.spider-game')?.dataset.spiderState==='ready',id);}
try{
 await mkdir('reports/spider-task-08/browser',{recursive:true});
 for(const mobile of[false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:mobile?2:1.25,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});page.on('request',request=>requests.push(request.url()));
  const saved=JSON.stringify({unlocked:50,stars:Array(50).fill(0),best:Array(50).fill(0)});await page.addInitScript(saved=>localStorage.setItem('buggo.spider.50-level.progress',saved),saved);
  await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await page.route('**/api/scores',r=>r.abort());await enter(page);assert.equal(requests.some(url=>/chapters\/[2-5]\.js/.test(url)),false);await choose(page,1);
  const ids=mobile?[1,11,21,31,35,37,40,41,50]:Array.from({length:50},(_,i)=>i+1),samples=[];
  for(const id of ids){
   if(mobile&&id!==1){await page.locator('.spider-card [data-spider=map]').click();await page.locator('[data-spider-map]').waitFor({state:'visible'});await choose(page,id);}
   await page.locator('[data-spider=reference]').click();await page.waitForFunction(id=>document.querySelector('.spider-game')?.dataset.spiderLevel===String(id)&&document.querySelector('.spider-game')?.dataset.spiderState==='playing',id);
   if([1,11,21,31,33,34,35,36,37,38,39,40,41,50].includes(id)){await page.waitForTimeout(id===35?650:id===37?1500:100);await page.screenshot({path:`reports/spider-task-08/browser/${mobile?'mobile':'desktop'}-chapter-${Math.ceil(id/10)}-level-${id}.png`});}
   await page.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='won',null,{timeout:15000});
   assert.equal(await page.locator('.spider-victory-star.is-earned').count(),3);assert.equal(await page.locator('.spider-game').getAttribute('data-spider-stars'),'3');
   samples.push({id,stars:3,ticks:Number(await page.locator('.spider-game').getAttribute('data-spider-tick'))});
   if(!mobile&&id<50){await page.locator('[data-spider=next]').click();await page.waitForFunction(id=>document.querySelector('.spider-game')?.dataset.spiderLevel===String(id+1),id);}
  }
  assert.equal(await page.locator('.spider-card [data-spider=next]').count(),0);assert.ok((await page.locator('.spider-card').textContent()).includes('/150'));
  assert.equal(await page.evaluate(()=>localStorage.getItem('buggo.spider.50-level.progress')),saved);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);assert.deepEqual(errors,[]);
  const stats=JSON.parse(await page.locator('.spider-game').getAttribute('data-scene-stats'));results.push({mobile,levels:samples,lazyChapters:true,progressUntouched:true,stats,errors});console.log(JSON.stringify({mobile,solved:samples.length,stars:samples.length*3,stats,errors}));await page.close();
 }
 await writeFile('reports/spider-task-08/browser/browser-solutions.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
