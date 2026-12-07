import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(process.env.BUGGO_PLAYWRIGHT_PATH?pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.BUGGO_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const url=process.env.BUGGO_URL||'http://127.0.0.1:4173/';
const directory='reports/spider-premium';await mkdir(directory,{recursive:true});
const results=[];
async function enterHouse(page){
 await page.goto(url);await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
}
async function enterSpider(page){const surface=page.locator('[data-house-surface]');await surface.focus();for(const key of['ArrowLeft','ArrowUp','Enter'])await page.keyboard.press(key);await page.locator('[data-spider-map]').waitFor({state:'visible'});}
async function stats(page){await page.waitForTimeout(700);return page.locator('[data-spider-map]').evaluate(node=>({...node.dataset}));}
async function measureFrames(page){return page.evaluate(()=>new Promise(resolve=>{
 const times=[];let start,last;
 function frame(time){start??=time;if(last!==undefined)times.push(time-last);last=time;if(time-start<4000){requestAnimationFrame(frame);return;}
  times.sort((a,b)=>a-b);resolve({fps:Math.round(times.length/(time-start)*10000)/10,p95Ms:Math.round(times[Math.floor(times.length*.95)]*10)/10,frames:times.length,durationMs:Math.round(time-start)});
 }requestAnimationFrame(frame);
}));}
try{
 for(const config of[{name:'desktop',width:1440,height:900,dpr:1.5},{name:'mobile',width:390,height:844,dpr:2},{name:'narrow-reduced',width:320,height:740,dpr:2,reduced:true}]){
  const page=await browser.newPage({viewport:{width:config.width,height:config.height},deviceScaleFactor:config.dpr,hasTouch:config.width<500,isMobile:config.width<500,reducedMotion:config.reduced?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.addInitScript(()=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked:15,stars:Array.from({length:50},(_,i)=>i<14?i%3+1:0),best:Array.from({length:50},(_,i)=>i<14?3:0)})));
  await enterHouse(page);await enterSpider(page);await page.waitForTimeout(2000);
  assert.equal(await page.locator('[data-spider-level]').count(),30);
  const nodeIds=await page.locator('[data-spider-level]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.spiderLevel)));
  assert.equal(new Set(nodeIds).size,30);assert.ok(nodeIds.every((id,i)=>!i||id===nodeIds[i-1]+1));
  assert.equal(await page.locator('[data-spider-level="15"]').getAttribute('data-level-state'),'current');
  assert.equal(await page.locator('[data-spider-level="16"]').getAttribute('data-level-state'),'locked');
  for(let id=1;id<15;id++)assert.equal(await page.locator(`[data-spider-level="${id}"] small`).textContent(),'★'.repeat((id-1)%3+1));
  await page.locator('[data-spider-level="16"]').evaluate(node=>node.click());assert.equal(await page.locator('[data-spider-map]').isVisible(),true);
  await page.screenshot({path:`${directory}/${config.name}-map.png`});
  const performance=await measureFrames(page),initial=await stats(page);
  const cycleStats=[];
  for(let cycle=0;cycle<3;cycle++){
   await page.locator('[data-spider-level="15"]').click();await page.locator('[data-spider=start]').waitFor();
   if(cycle===0){await page.locator('[data-spider=start]').click();await page.locator('[data-hud=pause]').click();await page.locator('[data-spider=resume]').click();await page.screenshot({path:`${directory}/${config.name}-gameplay.png`});}
   await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
   const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowDown');await enterSpider(page);
   const sample=await stats(page);cycleStats.push(sample);assert.equal(await page.locator('canvas').count(),1);
  }
  const geometries=cycleStats.map(value=>Number(value.mapGeometries)),textures=cycleStats.map(value=>Number(value.mapTextures));
  assert.ok(Math.max(...geometries)-Math.min(...geometries)<=2,JSON.stringify(geometries));assert.ok(Math.max(...textures)-Math.min(...textures)<=1,JSON.stringify(textures));
  const panel=page.locator('[data-spider-map]');await panel.hover();await page.mouse.wheel(0,-5000);await page.waitForTimeout(900);
  assert.equal(await page.locator('[data-spider-level="50"]').isDisabled(),true);assert.equal(await page.locator('[data-spider-level]').count(),30);
  await panel.focus();await page.keyboard.press('Home');await page.waitForTimeout(800);assert.equal(await page.locator('[data-spider-level="1"]').isVisible(),true);
  await panel.focus();await page.keyboard.press('End');await page.waitForTimeout(800);assert.equal(await page.locator('[data-spider-level="50"]').isVisible(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
  assert.deepEqual(errors,[]);const result={config,performance,initial,cycleGeometries:geometries,cycleTextures:textures,uniqueNumberedNodes:true,starsMatchSavedData:true,navigation:true,errors};results.push(result);console.log(JSON.stringify(result));await page.close();
 }
 for(const unlocked of[5,15,25,35,45,50]){
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(unlocked=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked})),unlocked);
  await enterHouse(page);await enterSpider(page);await page.waitForTimeout(600);await page.screenshot({path:`${directory}/world-${unlocked}.png`});
  assert.equal(await page.locator(`[data-spider-level="${unlocked}"]`).isDisabled(),false);await page.locator(`[data-spider-level="${unlocked}"]`).click();await page.locator('[data-spider=start]').waitFor();assert.deepEqual(errors,[]);results.push({unlocked,selection:true,errors});await page.close();
 }
 await writeFile(`${directory}/results.json`,JSON.stringify(results,null,2));
}finally{await browser.close();}
