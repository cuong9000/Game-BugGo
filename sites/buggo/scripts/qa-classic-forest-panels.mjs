import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
const{chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href),browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{for(const[width,height]of[[390,844],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/classic.html?progression=1',{waitUntil:'networkidle'});
 const ready=page.locator('#menu [data-game-panel=ready]');await ready.waitFor();await ready.locator('img').evaluate(i=>i.decode());assert.equal(await page.locator('#start').count(),1);await page.locator('#start').click();await page.waitForFunction(()=>state==='playing');
 await page.evaluate(()=>pause());await page.locator('#paused [data-game-panel=paused]').waitFor();await page.locator('#paused img').evaluate(i=>i.decode());assert.equal(await page.locator('#resume').count(),1);
 const inside=await page.locator('#paused [data-game-panel]').evaluate(c=>{const r=c.getBoundingClientRect(),a=c.querySelector('img').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&a.top>=0;});assert.ok(inside);
 await page.screenshot({path:`reports/forest-panels/classic-${width}x${height}-paused.png`});await page.locator('#resume').click();await page.waitForFunction(()=>state==='playing');assert.deepEqual(errors,[]);results.push({width,height,ready:true,pause:true,resume:true,inside,errors});await page.close();
}await writeFile('reports/forest-panels/classic-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}finally{await browser.close();}
