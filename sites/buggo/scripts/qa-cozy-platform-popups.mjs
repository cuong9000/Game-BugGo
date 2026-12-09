import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/cozy-platform-popups',{recursive:true});
try{for(const[width,height]of[[1440,900],[390,844],[320,640],[844,390]]){
 for(const signedIn of [false,true]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('**/api/**',r=>{const u=new URL(r.request().url());requests.push(u.pathname+u.search);const body=u.pathname==='/api/me'?{user:signedIn?{id:'qa-local',name:'Người chơi kiểm thử',avatar:'leaf'}:null,googleEnabled:true}:u.pathname==='/api/history'?{entries:[],best:0}:{entries:[],best:0};return r.fulfill({json:body});});
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
 const bounds=async selector=>{const v=await page.locator(selector).evaluate(d=>{const r=d.getBoundingClientRect(),c=getComputedStyle(d,'::before'),title=d.querySelector('.platform-title-art').getBoundingClientRect(),exit=d.querySelector('.platform-exit');return{inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,overflow:d.scrollWidth>d.clientWidth+1,frame:c.backgroundImage.includes('linear-gradient'),border:parseFloat(c.borderTopWidth),titleRaised:title.top<r.top+parseFloat(c.top)&&title.bottom>r.top+parseFloat(c.top),exit:!!exit,noCloseX:!d.querySelector('.dialog-close,.hub-popup-close')};});assert.ok(v.inside&&!v.overflow&&v.frame&&v.border>=9&&v.titleRaised&&v.exit&&v.noCloseX,JSON.stringify(v));return v;};
 await page.locator('[data-hud=leaderboard]').click();await page.locator('.ranking-view').waitFor();
 const ranking=await bounds('#dialog');const tabs=page.locator('[data-ranking-game]');assert.equal(await tabs.count(),6);
 await page.locator('#dialog .platform-title-art img').evaluate(img=>img.decode());assert.ok((await page.locator('#dialog .platform-title-art img').getAttribute('src')).includes('leaderboard-v1.webp'));
 const colors=await tabs.evaluateAll(ns=>ns.map(n=>({selected:n.getAttribute('aria-selected')==='true',background:getComputedStyle(n).backgroundImage,after:getComputedStyle(n,'::after').display})));assert.ok(colors.find(c=>c.selected).background.includes('255, 197, 46'));assert.ok(colors.find(c=>!c.selected).background.includes('255, 240, 205'));assert.ok(colors.every(c=>c.after==='none'));assert.equal(await page.locator('.buggo-tabs-frame').evaluate(n=>getComputedStyle(n).backgroundImage),'none');assert.equal(await page.locator('#dialog .platform-popup-footer').evaluate(n=>getComputedStyle(n).borderTopWidth),'0px');
 for(let i=0;i<6;i++){await tabs.nth(i).click();await page.waitForFunction(i=>document.querySelectorAll('[data-ranking-game]')[i].getAttribute('aria-selected')==='true',i);const sizes=await tabs.evaluateAll(ns=>ns.map(n=>({h:n.getBoundingClientRect().height,selected:n.getAttribute('aria-selected')==='true',top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom})));assert.ok(sizes[i].h>sizes[(i+1)%6].h);assert.ok(sizes.every(s=>Math.abs(s.bottom-sizes[i].bottom)<5));}
 await tabs.first().focus();await page.keyboard.press('ArrowRight');assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');assert.equal(await tabs.nth(1).evaluate(n=>n===document.activeElement),true);
 await page.screenshot({path:`reports/cozy-platform-popups/${width}-ranking.png`});await page.locator('#dialog .platform-exit').click();assert.equal(await page.locator('#dialog[open]').count(),0);
 await page.locator('[data-hud=profile]').click();await page.locator('[data-hub-panel=profile]').waitFor();const account=await bounds('#dialog');
 await page.locator('#dialog .platform-title-art img').evaluate(img=>img.decode());assert.ok((await page.locator('#dialog .platform-title-art img').getAttribute('src')).includes('account-v1.webp'));
 assert.equal(await page.locator('.auth-option-google').count(),signedIn?0:1);assert.equal(await page.locator('[data-logout]').count(),signedIn?1:0);
 await page.screenshot({path:`reports/cozy-platform-popups/${width}-account-${signedIn?'member':'guest'}.png`});await page.locator('#dialog [data-close]').click();
 await page.locator('[data-hud=settings]').click();const settings=await bounds('[data-hub-settings]');const toggle=page.locator('[data-hud=ambient]');assert.equal(await toggle.isDisabled(),true);
 await page.locator('#hub-settings-title img').evaluate(img=>img.decode());assert.equal(await page.locator('#hub-settings-title img').getAttribute('alt'),'Cài đặt');
 await page.screenshot({path:`reports/cozy-platform-popups/${width}-settings.png`});await page.locator('[data-hud=close-settings]').click();assert.equal(await page.locator('dialog[open]').count(),0);
 assert.deepEqual(errors,[]);results.push({width,height,signedIn,ranking,account,settings,tabs:6,keyboard:true,settingsRespectsReducedMotion:true,errors});console.log(JSON.stringify({width,signedIn,pass:true}));await page.close();
 }}await writeFile('reports/cozy-platform-popups/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
