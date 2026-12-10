import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const base='https://game-bug-go.vercel.app',results=[],browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const [width,height,mode] of [[1440,900,'house'],[390,844,'house'],[1440,900,'game'],[390,844,'game'],[390,844,'blocked']]){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];let authenticated=false,navigations=0;
  page.on('pageerror',error=>errors.push(error.message));page.on('framenavigated',frame=>{if(frame===page.mainFrame())navigations++;});
  await context.route('**/api/me',r=>r.fulfill({json:{user:authenticated?{id:98765,name:'Kiểm thử giữ nguyên cảnh',avatar:'leaf'}:null,googleEnabled:true}}));
  await context.route('**/api/history',r=>r.fulfill({json:{entries:[],best:0}}));
  await context.route('**/api/auth/google?popup=*',async r=>{const response=await r.fetch({maxRedirects:0});assert.equal(response.status(),302);const headers={...response.headers(),'content-type':'text/html'};delete headers.location;await r.fulfill({response,status:200,headers,body:'<title>OAuth fixture</title><p>Authentication fixture, no real login</p>'});});
  // Simulate only successful identity exchange. Failure callback below uses the actual production server.
  await context.route('**/api/auth/google/callback?code=release-fixture',async r=>{const request=r.request(),cookies=await context.cookies(base),attempt=cookies.find(c=>c.name==='buggo_oauth_popup')?.value;assert.ok(attempt);authenticated=true;await r.fulfill({status:302,headers:{location:'/auth-complete.html#attempt='+attempt+'&success=1'}});});
  await page.goto(base);await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE',null,{timeout:45000});await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  if(mode==='game'){await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.locator('[data-arena-action=start]').click();await page.locator('[data-hud=pause]').waitFor({state:'visible'});}
  await page.evaluate(()=>{window.releaseMarker={surface:document.querySelector('[data-house-surface]'),frame:document.querySelector('iframe[title="Bộ điều khiển Tắc kè săn mồi"]'),state:document.querySelector('.hub-stage').dataset.houseState,hash:location.hash};document.querySelector('#account-link').click();});
  const dialog=page.locator('#dialog'),google=dialog.locator('[data-google-login]');await google.waitFor();const before=navigations;
  if(mode==='blocked'){await page.evaluate(()=>window.open=()=>null);await google.click();await dialog.getByText('Trình duyệt đang chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.').waitFor();}
  else{
   const [cancel]=await Promise.all([page.waitForEvent('popup'),google.click()]);try{await cancel.waitForURL('**/api/auth/google?popup=*',{timeout:15000});}catch(error){console.log(JSON.stringify({phase:'initial-provider',url:cancel.isClosed()?'closed':new URL(cancel.url()).origin+new URL(cancel.url()).pathname,mainStatus:await dialog.innerText()}));throw error;}await cancel.goto(base+'/api/auth/google/callback?error=access_denied');await dialog.getByText('Đăng nhập Google chưa hoàn tất. Hãy thử lại.').waitFor();if(!cancel.isClosed())await cancel.waitForEvent('close');
   const [popup]=await Promise.all([page.waitForEvent('popup'),google.click()]);await popup.waitForURL('**/api/auth/google?popup=*');await popup.goto(base+'/api/auth/google/callback?code=release-fixture').catch(error=>{if(!/closed|aborted/i.test(error.message))throw error;});await dialog.locator('.account-summary-row h2').getByText('Kiểm thử giữ nguyên cảnh').waitFor({timeout:15000});
  }
  assert.equal(navigations,before);assert.equal(await page.evaluate(()=>{const m=window.releaseMarker;return m.surface===document.querySelector('[data-house-surface]')&&m.frame===document.querySelector('iframe[title="Bộ điều khiển Tắc kè săn mồi"]')&&m.state===document.querySelector('.hub-stage').dataset.houseState&&m.hash===location.hash;}),true);assert.deepEqual(errors,[]);
  await page.screenshot({path:`reports/google-login-release/${width}-${mode}.png`});results.push({width,height,mode,noMainNavigation:true,sameScene:true,realFailureCallback:mode!=='blocked',simulatedSuccessfulIdentity:mode!=='blocked',errors});console.log(JSON.stringify(results.at(-1)));await context.close();
 }
 await writeFile('reports/google-login-release/browser-results.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
