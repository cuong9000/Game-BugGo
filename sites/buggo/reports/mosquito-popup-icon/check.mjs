import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const hash=data=>createHash('sha256').update(data).digest('hex');
for(const id of ['hungry-gecko','mouse-smash','ant-smash','ninja-cat','jumping-box']){
 const file=`public/assets/ranking-characters/${id}.webp`;
 assert.equal(hash(await readFile(file)),hash(execFileSync('git',['show',`HEAD:sites/buggo/${file}`])),'other icon unchanged: '+id);
}
const expectedHash=hash(await readFile('public/assets/ranking-characters/crazy-fly.webp'));
assert.notEqual(expectedHash,hash(execFileSync('git',['show','HEAD:sites/buggo/public/assets/ranking-characters/crazy-fly.webp'])),'old fly asset replaced');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/me',r=>r.fulfill({json:{user:{id:1,name:'Người chơi kiểm thử',avatar:'leaf'},googleEnabled:true}}));
  await page.route('**/api/leaderboard*',r=>r.fulfill({json:{entries:[],me:null}}));
  await page.route('**/api/history',r=>r.fulfill({json:{entries:['home-defender','crazy-fly'].map((gameId,i)=>({gameId,score:100+i,playedAt:1796893200000,caught:3,rules:'fixture'})),best:101}}));
  await page.goto('http://127.0.0.1:4173/');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await page.locator('[data-hud=leaderboard]').click();const dialog=page.locator('#dialog'),tab=dialog.locator('[data-ranking-game=home-defender]');await tab.click();await tab.locator('img').evaluate(image=>image.decode());
  assert.equal(await tab.getAttribute('aria-selected'),'true');assert.match(await tab.locator('img').getAttribute('src'),/crazy-fly\.webp$/);await page.screenshot({path:`reports/mosquito-popup-icon/ranking-${width}.png`});
  await dialog.locator('[data-close]').click();await page.locator('[data-hud=profile]').click();await dialog.locator('tbody tr').nth(1).waitFor();
  const images=dialog.locator('.history-game img');assert.equal(await images.count(),2);for(const image of await images.all()){assert.match(await image.getAttribute('src'),/crazy-fly\.webp$/);await image.evaluate(node=>node.decode());}
  assert.ok((await dialog.locator('tbody').innerText()).includes('Muỗi đột kích'));await page.screenshot({path:`reports/mosquito-popup-icon/history-${width}.png`});
  const response=await page.request.get('http://127.0.0.1:4173/assets/ranking-characters/crazy-fly.webp');assert.equal(response.status(),200);assert.equal(hash(await response.body()),expectedHash);assert.deepEqual(errors,[]);
  results.push({width,height,rankingMosquito:true,historyMosquito:true,legacyGameId:true,servedAssetMatches:true,otherFiveIconsUnchanged:true,errors});await page.close();
 }
 await writeFile('reports/mosquito-popup-icon/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
