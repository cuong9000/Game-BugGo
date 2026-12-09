import assert from 'node:assert/strict';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/spider-victory-popup',{recursive:true});
try{for(const [width,height]of [[1440,900],[390,844],[320,640],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const progress=JSON.stringify({unlocked:50,stars:Array(50).fill(0),best:Array(50).fill(0)});await page.addInitScript(value=>localStorage.setItem('buggo.spider.50-level.progress',value),progress);
 await page.goto('http://127.0.0.1:4173/?developer=1',{waitUntil:'networkidle'});
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
 await page.locator('[data-spider-map]').waitFor({state:'visible'});await page.locator('[data-spider-map]').focus();await page.keyboard.press('Home');await page.waitForTimeout(700);await page.locator('[data-spider-map] [data-spider-level="1"]').click();await page.locator('[data-spider=start]').waitFor();
 async function solve(){await page.locator('[data-spider=reference]').click();await page.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='won',{},{timeout:15000});await page.waitForTimeout(500);}
 async function inspect(level){return page.locator('.spider-victory-card').evaluate((card,level)=>{const r=card.getBoundingClientRect(),stars=card.querySelector('.spider-victory-stars').getBoundingClientRect();return {level,earned:card.querySelectorAll('.spider-victory-star.is-earned').length,empty:card.querySelectorAll('.spider-victory-star.is-empty').length,actions:[...card.querySelectorAll('button')].map(b=>b.dataset.spider),inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&stars.top>=0,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight,html:card.innerText};},level);}
 await solve();const first=await inspect(1);assert.equal(first.earned,3);assert.equal(first.empty,0);assert.deepEqual(first.actions,['next','restart','map']);assert.ok(first.inside&&!first.overflow,JSON.stringify(first));
 await page.screenshot({path:`reports/spider-victory-popup/${width}x${height}-level-1.png`});
 await page.locator('.spider-victory-card [data-spider=restart]').click();await page.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing'&&document.querySelector('.spider-game')?.dataset.spiderLevel==='1');
 await solve();await page.locator('.spider-victory-card [data-spider=next]').click();await page.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderLevel==='2'&&document.querySelector('.spider-game')?.dataset.spiderState==='playing');
 await solve();await page.locator('.spider-victory-card [data-spider=map]').click();await page.locator('[data-spider-map]').waitFor({state:'visible'});
 await page.locator('[data-spider-map]').focus();await page.keyboard.press('End');await page.waitForTimeout(650);await page.locator('[data-spider-map] [data-spider-level="50"]').focus();await page.keyboard.press('Enter');await page.locator('[data-spider=start]').waitFor();await solve();
 const last=await inspect(50);assert.equal(last.earned,3);assert.deepEqual(last.actions,['restart','map']);assert.ok(last.inside&&!last.overflow,JSON.stringify(last));
 await page.screenshot({path:`reports/spider-victory-popup/${width}x${height}-level-50.png`});
 await page.locator('.spider-victory-card [data-spider=map]').click();await page.locator('[data-spider-map]').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>localStorage.getItem('buggo.spider.50-level.progress')),progress);assert.deepEqual(errors,[]);
 results.push({width,height,first,last,replay:true,next:true,map:true,trialProgressUnchanged:true,errors});await writeFile('reports/spider-victory-popup/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify({width,height,pass:true}));await page.close();
}await writeFile('reports/spider-victory-popup/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
