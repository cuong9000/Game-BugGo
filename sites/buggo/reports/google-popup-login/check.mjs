import assert from 'node:assert/strict';
import {once} from 'node:events';
import {writeFile} from 'node:fs/promises';
import {createBuggo} from '../../server.mjs';
import {createTestDatabase} from '../../test-support/database.mjs';
import {fakeSupabase} from '../../test-support/supabase-fixture.mjs';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const provider=fakeSupabase(),database=await createTestDatabase(),server=await createBuggo({database,supabaseAuth:provider.serverAuth});server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;provider.connect(base);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{
 for(const [width,height,mode] of [[1440,900,'house'],[390,844,'house'],[1440,900,'game'],[390,844,'game'],[1440,900,'isolated'],[390,844,'blocked']]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];let mainNavigations=0;
  page.on('pageerror',error=>errors.push(error.message));page.on('framenavigated',frame=>{if(frame===page.mainFrame())mainNavigations++;});
  await context.route('https://buggo-fixture.supabase.co/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Google fixture</title><p>Google OAuth verification fixture</p>'}));
  await page.goto(base);await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  if(mode==='game'){await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.locator('[data-arena-action=start]').click();await page.locator('[data-hud=pause]').waitFor({state:'visible'});}
  await page.evaluate(()=>{window.loginSceneMarker={surface:document.querySelector('[data-house-surface]'),canvas:document.querySelector('[data-house-surface] canvas'),state:document.querySelector('.hub-stage').dataset.houseState,frame:document.querySelector('iframe[title="Bộ điều khiển Tắc kè săn mồi"]'),hash:location.hash};document.querySelector('#account-link').click();});
  const dialog=page.locator('#dialog'),google=dialog.locator('[data-google-login]');await google.waitFor();const navigationBefore=mainNavigations;
  if(mode==='blocked'){
   await page.evaluate(()=>window.open=()=>null);await google.click();await dialog.getByText('Trình duyệt đang chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.').waitFor();assert.equal(mainNavigations,navigationBefore);assert.ok(await google.isVisible());
  }else{
   // Cancel once, then retry using the same scene and OAuth flow.
   const [cancelPopup]=await Promise.all([page.waitForEvent('popup'),google.click()]);await cancelPopup.waitForURL('https://buggo-fixture.supabase.co/**');
   const cancelCookie=(await context.cookies(base)).find(c=>c.name==='buggo_oauth_popup');assert.ok(cancelCookie);
   await cancelPopup.goto(base+'/api/auth/google/callback?error=access_denied');await dialog.getByText('Đăng nhập Google chưa hoàn tất. Hãy thử lại.').waitFor();if(!cancelPopup.isClosed())await cancelPopup.waitForEvent('close');
   const [popup]=await Promise.all([page.waitForEvent('popup'),google.click()]);await popup.waitForURL('https://buggo-fixture.supabase.co/**');
   const grant=provider.grant(popup.url(),{id:'773e7137-a17e-484f-bf77-e8a2c44c0062',sub:'browser-popup-player',name:'Đăng nhập không tải lại'});
   const popupCookie=(await context.cookies(base)).find(c=>c.name==='buggo_oauth_popup');assert.ok(popupCookie);
   if(mode==='isolated'){
    await popup.close();const detached=await context.newPage();await detached.goto(grant);await dialog.locator('.account-summary-row').waitFor({timeout:15000});await detached.close();
   }else await popup.goto(grant).catch(error=>{if(!/closed|aborted/i.test(error.message))throw error;});
   await dialog.locator('.account-summary-row h2').getByText('Đăng nhập không tải lại').waitFor({timeout:15000});
   assert.ok((await context.cookies(base)).some(c=>c.name==='buggo_login'&&c.httpOnly));
   await page.screenshot({path:`reports/google-popup-login/${width}-${mode}.png`});
  }
  assert.equal(mainNavigations,navigationBefore,'main page never navigated');
  assert.equal(await page.evaluate(()=>{const m=window.loginSceneMarker;return m.surface===document.querySelector('[data-house-surface]')&&m.canvas===document.querySelector('[data-house-surface] canvas')&&m.state===document.querySelector('.hub-stage').dataset.houseState&&m.frame===document.querySelector('iframe[title="Bộ điều khiển Tắc kè săn mồi"]')&&m.hash===location.hash;}),true,'scene, gameplay iframe and route preserved');
  await dialog.locator('[data-close]').click();
  if(mode==='game')assert.equal(await page.locator('.hub-stage').getAttribute('data-house-state'),'GAMEPLAY');
  assert.deepEqual(errors,[]);const row={width,height,mode,noMainNavigation:true,sameScene:true,authenticated:mode!=='blocked',failureAndRetry:mode!=='blocked',errors};results.push(row);console.log(JSON.stringify(row));await context.close();
 }
 await writeFile('reports/google-popup-login/results.json',JSON.stringify(results,null,2));
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
