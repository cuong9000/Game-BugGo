import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';

const expected=new Map([
  ['hungry-gecko','progression-v3'],
  ['ant-colony','ant-colony-v1'],
  ['cockroach-survival','cockroach-runner-v2'],
  ['home-defender','home-defender-v4']
]);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
  await mkdir('reports/leaderboard',{recursive:true});
  for(const mobile of [false,true]){
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
    const errors=[],requests=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/api/leaderboard?*',route=>{
      const url=new URL(route.request().url()),game=url.searchParams.get('game'),rules=url.searchParams.get('rules');
      requests.push({game,rules,period:url.searchParams.get('period')});
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({entries:[{id:100,name:`Player ${game}`,avatar:'leaf',score:123,rank:1}],me:null})});
    });
    await page.goto('http://127.0.0.1:4173/#/leaderboard',{waitUntil:'networkidle'});
    assert.equal(await page.locator('[data-ranking-game]').count(),6);
    assert.equal(await page.locator('[data-period]').count(),0);
    assert.equal(await page.locator('[data-ranking-game] img').count(),6);
    assert.equal(await page.locator('[data-ranking-game] img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0)),true);
    for(const [game,rules] of expected){
      await page.locator(`[data-ranking-game="${game}"]`).click();
      await page.locator('#ranking-content').getByText(`Player ${game}`).waitFor();
      assert.equal(requests.at(-1).game,game);
      assert.equal(requests.at(-1).rules,rules);
      assert.equal(requests.at(-1).period,'all');
    }
    for(const game of ['cheese-heist','spider-web-master']){
      const count=requests.length;
      await page.locator(`[data-ranking-game="${game}"]`).click();
      await page.locator('#ranking-content').getByText('Game này chưa hỗ trợ bảng xếp hạng trực tuyến.').waitFor();
      assert.equal(requests.length,count);
    }
    await page.locator('[data-ranking-game="spider-web-master"]').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('[data-ranking-game="cockroach-survival"]').getAttribute('aria-selected'),'true');
    await page.locator('#ranking-content').getByText('Player cockroach-survival').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.screenshot({path:`reports/leaderboard/${mobile?'mobile':'desktop'}-game-tabs.png`});
    results.push({mobile,requests:requests.length,errors});
    await page.close();
  }
  for(const width of [1440,390,320]){
    const mobile=width<500;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/api/leaderboard?*',route=>{
      const game=new URL(route.request().url()).searchParams.get('game');
      const entries=game==='hungry-gecko'?[]:[{id:100,name:`Player ${game}`,avatar:'leaf',score:123,rank:1}];
      return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({entries,me:null})});
    });
    await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
    const surface=page.locator('[data-house-surface]');
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
    await surface.focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
    await page.locator('[data-hud="leaderboard"]').click();
    const tabs=page.locator('#dialog[open] [data-ranking-game]');
    await tabs.first().waitFor();
    assert.equal(await tabs.count(),6);
    assert.equal(await tabs.evaluateAll(buttons=>buttons.every(button=>button.textContent.trim()===''&&button.getAttribute('aria-label')&&button.querySelector('img')?.complete&&button.querySelector('img')?.naturalWidth>0)),true);
    const tabBoxes=await tabs.evaluateAll(buttons=>buttons.map(button=>({top:button.getBoundingClientRect().top,width:button.getBoundingClientRect().width})));
    assert.equal(tabBoxes.every(box=>Math.abs(box.top-tabBoxes[0].top)<2&&box.width>30),true);
    assert.equal(await tabs.first().evaluate(button=>getComputedStyle(button,'::after').opacity),'1');
    await page.locator('#dialog[open] #ranking-content').getByText('Chưa có điểm online').waitFor();
    await page.locator('#dialog[open] [data-ranking-game="spider-web-master"]').click();
    await page.locator('#dialog[open] #ranking-content').getByText('Game này chưa hỗ trợ bảng xếp hạng trực tuyến.').waitFor();
    await page.locator('#dialog[open] [data-ranking-game="ant-colony"]').click();
    await page.locator('#dialog[open] .ranking-game-title').getByText('Kiến vận chuyển').waitFor();
    await page.locator('#dialog[open] #ranking-content').getByText('Player ant-colony').waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.querySelector('#dialog').scrollWidth>document.querySelector('#dialog').clientWidth),false);
    await page.waitForTimeout(250);
    await page.screenshot({path:`reports/leaderboard/house-popup-${width}.png`});
    results.push({popupWidth:width,iconsInOneRow:true,errors});
    await page.close();
  }
  console.log(JSON.stringify(results,null,2));
  assert.equal(results.some(result=>result.errors.length),false);
}finally{await browser.close();}
