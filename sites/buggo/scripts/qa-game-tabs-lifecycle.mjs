import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[],queries=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.route('**/api/**',r=>{const u=new URL(r.request().url());if(u.pathname==='/api/leaderboard')queries.push(u.search);return r.fulfill({json:u.pathname==='/api/me'?{user:null,googleEnabled:true}:{entries:[]}});});
await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
const initialCanvas=await page.locator('canvas').count();
for(let i=0;i<20;i++){
 await page.locator('[data-hud=leaderboard]').click();const tab=page.locator('[data-ranking-game]').nth(i%6);await tab.click();await page.waitForTimeout(360);
 const ui=await tab.evaluate(n=>({name:n.getAttribute('aria-label'),selected:n.getAttribute('aria-selected'),animation:getComputedStyle(n.querySelector('img')).animationName,after:getComputedStyle(n,'::after').display,transform:getComputedStyle(n).transform}));
 assert.equal(ui.selected,'true');assert.equal(ui.animation,'buggo-tab-breathe');assert.equal(ui.after,'none');assert.equal(await page.locator('.ranking-game-title').textContent(),ui.name);assert.equal(await page.locator('canvas').count(),initialCanvas);
 await page.locator('#dialog .platform-exit').click();assert.equal(await page.locator('.buggo-game-tabs').count(),1);assert.equal(await page.locator('#dialog[open]').count(),0);
}
assert.deepEqual(errors,[]);const result={cycles:20,motion:true,canvasBefore:initialCanvas,canvasAfter:await page.locator('canvas').count(),rankingRequests:queries.length,errors};await writeFile('reports/cozy-platform-popups/tab-lifecycle.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await browser.close();}
