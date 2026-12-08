import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFile,mkdir} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/mouse-ready-art',{recursive:true});
try{for(const[width,height]of[[1440,900],[390,844],[320,640],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');
 const panel=page.locator('[data-panel-game=mouse][data-game-panel=ready]');await panel.waitFor();await panel.locator('img').evaluate(i=>i.decode());
 const info=await panel.evaluate(c=>{const img=c.querySelector('img'),a=img.getBoundingClientRect(),r=c.getBoundingClientRect();return{src:img.getAttribute('src'),naturalWidth:img.naturalWidth,inside:a.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};});assert.ok(info.src.endsWith('mouse-ready-v2.webp'));assert.ok(info.naturalWidth>1000&&info.inside);assert.deepEqual(errors,[]);
 await page.screenshot({path:`reports/mouse-ready-art/${width}x${height}.png`});results.push({width,height,...info,errors});await page.close();
}await writeFile('reports/mouse-ready-art/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}finally{await browser.close();}
