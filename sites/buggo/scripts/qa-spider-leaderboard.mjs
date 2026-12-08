import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const base=process.env.BUGGO_QA_URL||'http://127.0.0.1:4173',directory=process.env.BUGGO_QA_REPORT_DIR||'reports/spider-leaderboard';await mkdir(directory,{recursive:true});
try{for(const width of [1440,390,320]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Isolate Spider's local database query. Other tabs use the real production API,
 // since the local configured high_scores reader can time out independently.
 await page.route('**/api/leaderboard?*',async route=>{const url=new URL(route.request().url());if(url.searchParams.get('game')==='spider-web-master')return route.continue();const response=await fetch('https://game-bug-go.vercel.app/api/leaderboard'+url.search);return route.fulfill({status:response.status,contentType:'application/json',body:await response.text()});});
 // No mocked leaderboard response: both page and popup request the configured Supabase database.
 for(const popup of [false,true]){
  await page.goto(base+(popup?'/':'/#/leaderboard'),{waitUntil:'networkidle'});
  if(popup){const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await page.locator('[data-hud=leaderboard]').click();}
  const root=popup?page.locator('#dialog'):page.locator('#main');await root.locator('[data-ranking-game="spider-web-master"]').click();
  await root.locator('.ranking-row--spider').first().waitFor();
  const rows=root.locator('.ranking-row--spider'),count=await rows.count();assert.ok(count>0);
  assert.equal(await root.locator('[data-ranking-game]').count(),6);
  for(const row of await rows.all()){
   assert.match((await row.locator('.ranking-levels').textContent()).trim(),/^\d+$/);
   assert.match((await row.locator('.ranking-stars').textContent()).trim(),/^\d+$/);
   assert.ok(await row.locator('.ranking-player .ranking-stars').isVisible());
   assert.equal(await row.locator('.ranking-perfect').count(),0);
   assert.equal(await row.locator('.ranking-levels>svg + .ranking-level-count').count(),1);
   assert.equal(await row.locator('.ranking-stars>.ranking-star-count + svg').count(),1);
   const star=await row.locator('.ranking-stars').evaluate(n=>({visible:getComputedStyle(n).display,font:getComputedStyle(n).fontSize}));
   assert.notEqual(star.visible,'none');
  }
  const style=await rows.first().locator('.ranking-levels').evaluate(n=>({color:getComputedStyle(n).color,weight:getComputedStyle(n).fontWeight,size:getComputedStyle(n).fontSize}));
  assert.equal(style.color,'rgb(78, 124, 54)');assert.ok(Number(style.weight)>=800);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`${directory}/${popup?'popup':'page'}-${width}.png`});
  await root.locator('[data-ranking-game="hungry-gecko"]').click();await root.locator('.ranking-score--points,.empty').first().waitFor();assert.equal(await root.locator('.ranking-row--spider').count(),0);
  for(const score of await root.locator('.ranking-score--points').all()){assert.match((await score.textContent()).trim(),/^\d+$/);assert.equal(await score.locator('span + svg').count(),1);}
  results.push({width,popup,database:'configured Supabase; real API responses',rows:count,style,errors:[...errors]});
 }assert.deepEqual(errors,[]);await page.close();
}await writeFile(directory+'/qa.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
