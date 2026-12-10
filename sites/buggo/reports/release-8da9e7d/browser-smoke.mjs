import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const origin='https://game-bug-go.vercel.app',results=[];
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const games=[['gecko',[],'[data-arena-action=start]'],['mouse',['ArrowLeft'],'[data-mouse=start]'],['roach',['ArrowRight'],'[data-roach=start]'],['spider',['ArrowLeft','ArrowUp'],'[data-spider=start]'],['defender',['ArrowUp'],'[data-defender=start]'],['ant',['ArrowRight','ArrowUp'],'[data-ant=start]']];
try{
 for(const mobile of [false,true])for(const [game,keys,start] of games){
  if(process.env.RELEASE_GAME&&process.env.RELEASE_GAME!==game)continue;
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[];let scorePosts=0;
  page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{if(request.method()==='POST'&&new URL(request.url()).pathname==='/api/scores')scorePosts++;});
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE',null,{timeout:45000});
  const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW',null,{timeout:20000});
  if(game==='gecko')await page.screenshot({path:`reports/release-8da9e7d/${mobile?'mobile':'desktop'}-house.png`});
  await surface.focus();for(const key of [...keys,'Enter'])await page.keyboard.press(key);
  await page.locator(start).click({timeout:30000});
  const home=page.locator('[data-hud=home]');await home.waitFor({state:'visible'});await home.click();
  const popup=page.locator('.exit-confirm-dialog');await popup.waitFor({state:'visible'});
  assert.equal(await popup.locator('h2').innerText(),'KẾT THÚC LƯỢT CHƠI?');
  assert.equal(await popup.locator('.exit-confirm-guest').isVisible(),true);
  await popup.locator('img').evaluate(image=>image.decode());
  const first=await popup.locator('[data-exit-confirm=continue]').boundingBox(),second=await popup.locator('[data-exit-confirm=save]').boundingBox();
  assert.ok(second.y>=first.y+first.height,'stacked buttons');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`reports/release-8da9e7d/${mobile?'mobile':'desktop'}-${game}-exit.png`});
  await popup.locator('[data-exit-confirm=continue]').click();await popup.waitFor({state:'hidden'});
  await home.click();await popup.waitFor({state:'visible'});await popup.locator('[data-exit-confirm=save]').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW',null,{timeout:20000});
  assert.deepEqual(errors,[]);assert.equal(scorePosts,0,'guest does not submit online scores');
  const row={game,mobile,ready:true,play:true,exitTitle:true,verticalButtons:true,continue:true,returnHouse:true,scorePosts,errors};results.push(row);console.log(JSON.stringify(row));
  await writeFile('reports/release-8da9e7d/browser-results.json',JSON.stringify(results,null,2));await page.close();
 }
}finally{await browser.close();}
