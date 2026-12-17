import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH) : 'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const results=[],errors=[];
try {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  page.setDefaultTimeout(30000);
  page.on('response',response=>{
    if(response.status()>=400)console.log(response.status(),new URL(response.url()).pathname);
  });
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,220))});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
  await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));
  // Guest gecko also requests a round ID even when the local database is absent.
  await page.route('**/api/rounds',r=>r.fulfill({json:{id:'house-theme-guest',seed:r.request().postDataJSON()?.seed??1234}}));
  await page.route('**/api/scores',r=>{errors.push('Guest score submitted');return r.abort()});
  await page.goto(new URL('/?quality=low',process.env.BUGGO_URL||'http://127.0.0.1:4174/').href);
  const surface=page.locator('[data-house-surface]'),theme=page.locator('[data-hud=theme]');
  async function pressButton(button) {
    await button.waitFor({state:'visible'});
    const b=await button.boundingBox();
    const x=b.x+b.width/2,y=b.y+b.height/2;
    assert.ok(await button.evaluate((node,{x,y})=>node.contains(document.elementFromPoint(x,y)),{x,y}),'Button is obscured');
    await page.mouse.click(x,y);
  }
  const state=s=>page.waitForFunction(s=>document.querySelector('.hub-stage')?.dataset.houseState===s,s);
  await state('WELCOME_GATE');
  await theme.click();
  await surface.press('Enter');
  await state('HOUSE_OVERVIEW');
  // Navigate between adjacent rooms in one session, preserving the last selection.
  for (const [game,key] of [
    ['arena-action',null],['mouse','ArrowLeft'],['spider','ArrowUp'],
    ['defender','ArrowRight'],['ant','ArrowRight'],['roach','ArrowDown']
  ]) {
    console.log('Opening',game);
    await page.waitForTimeout(460);
    if (key) await surface.press(key);
    await surface.press('Enter');
    await state('GAMEPLAY');
    const start=page.locator('[data-'+game+'=start]');
    await start.waitFor({state:'visible'});
    await page.waitForTimeout(520);
    if(game==='defender')await pressButton(start);
    else await start.click();
    const home=page.locator('[data-hud=home]');
    await home.waitFor({state:'visible'});
    console.log('Playing',game);
    assert.equal(await theme.isVisible(),false);
    await home.click();
    console.log('Leaving',game);
    await page.locator('[data-exit-confirm=save]').click();
    console.log('Confirmed',game);
    await state('HOUSE_OVERVIEW');
    await theme.waitFor({state:'visible'});
    assert.equal(await theme.getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(()=>localStorage.getItem('buggo.house.theme')),'night');
    results.push({game,started:true,hiddenInGame:true,returnedToNight:true});
    console.log(game,'OK');
  }
  await page.locator('[data-hud=home]').click();
  await state('WELCOME_GATE');
  assert.equal(await theme.getAttribute('aria-pressed'),'true');
  await page.waitForTimeout(450);
  await page.screenshot({path:'reports/house-theme/returned.jpg',quality:93});
  assert.deepEqual(errors,[]);
} finally {
  await writeFile(new URL('journeys.json',import.meta.url),JSON.stringify({results,errors},null,2)+'\n');
  await browser.close();
}
