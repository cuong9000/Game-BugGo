import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const mode of ['desktop','mobile']){
  const mobile=mode==='mobile',page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{
   const {HomeDefender}=await import('/home-defender/engine.js');
   const start=HomeDefender.prototype.start,upgrade=HomeDefender.prototype.upgrade;
   window.__successfulUpgrades=0;
   HomeDefender.prototype.start=function(...args){const ok=start.apply(this,args);if(ok)this.xp=8;return ok;};
   HomeDefender.prototype.upgrade=function(...args){const ok=upgrade.apply(this,args);if(ok)window.__successfulUpgrades++;return ok;};
  });
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();
  const cards=page.locator('.defender-upgrade-card');
  await cards.first().waitFor({state:'visible',timeout:10000});
  if(await cards.count()!==3)throw Error(`${mode}: expected three upgrade cards`);
  if(await page.locator('.defender-card--upgrade h2').textContent()!=='Lên cấp 2!')throw Error(`${mode}: level title changed`);
  if(await page.locator('.defender-card--upgrade p').textContent()!=='Chọn một nâng cấp cho người bảo vệ.')throw Error(`${mode}: level instruction changed`);
  if(await page.locator('.defender-upgrade-grid button button').count())throw Error(`${mode}: nested select button remains`);
  if(!mobile)await page.waitForTimeout(650);
  const cardRows=await cards.evaluateAll(nodes=>nodes.map(node=>node.offsetTop));
  if(new Set(cardRows).size!==1)throw Error(`${mode}: cards are not on one row: ${JSON.stringify(cardRows)}`);
  const dimensions=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,pageHeight:document.documentElement.scrollHeight,viewportHeight:innerHeight}));
  if(dimensions.pageWidth>dimensions.viewportWidth+1||dimensions.pageHeight>dimensions.viewportHeight+1)throw Error(`${mode}: viewport overflow ${JSON.stringify(dimensions)}`);
  if(await page.locator('.defender-upgrade-icon').count()!==3)throw Error(`${mode}: icon art missing`);
  const iconTypes=await cards.evaluateAll(nodes=>nodes.map(node=>node.dataset.upgradeId));
  if(new Set(iconTypes).size!==3)throw Error(`${mode}: upgrade choices repeated`);
  const animation=await cards.first().evaluate(node=>getComputedStyle(node).animationName);
  if(mobile&&animation!=='none'||!mobile&&animation!=='defender-upgrade-enter')throw Error(`${mode}: reduced motion or stagger animation incorrect`);
  await page.keyboard.press('Shift+Tab');
  if(!await cards.last().evaluate(node=>node===document.activeElement))throw Error(`${mode}: reverse keyboard navigation left the popup`);
  await page.keyboard.press('Tab');
  if(!await cards.first().evaluate(node=>node===document.activeElement))throw Error(`${mode}: keyboard navigation did not wrap to the first card`);
  if(!mobile){await cards.first().hover();await page.waitForTimeout(240);const border=await cards.first().evaluate(node=>getComputedStyle(node).borderColor);if(border!=='rgb(232, 174, 38)')throw Error(`hover border did not turn yellow: ${border}`);}
  await mkdir('reports/home-defender',{recursive:true});
  await page.screenshot({path:`reports/home-defender/${mode}-levelup.png`});
  const first=cards.first();
  if(mobile)await first.tap();else await first.click();
  await first.evaluate(node=>node.click());
  await page.locator('.defender-overlay').waitFor({state:'hidden',timeout:2500});
  if(await page.evaluate(()=>window.__successfulUpgrades)!==1)throw Error(`${mode}: first card was not applied once`);
  if(mobile&&await page.locator('.defender-upgrade-ghost').count())throw Error(`${mode}: reduced motion should skip selection animation`);
  if(!mobile)await page.locator('.defender-upgrade-ghost').waitFor({state:'visible',timeout:1000});
  for(const key of ['Enter','Space']){
   const before=await page.evaluate(()=>window.__successfulUpgrades);
   await page.keyboard.press('Escape');
   await page.locator('[data-defender=restart]').click();
   await page.waitForFunction(()=>{const overlay=document.querySelector('.defender-overlay');return overlay&&!overlay.hidden&&overlay.querySelector('.defender-upgrade-card')&&document.activeElement?.classList.contains('defender-upgrade-card');},null,{timeout:10000});
   await page.keyboard.press(key);
   await page.waitForFunction(previous=>window.__successfulUpgrades===previous+1,before,{timeout:2500});
   await page.locator('.defender-overlay').waitFor({state:'hidden',timeout:2500});
  }
  if(await page.evaluate(()=>window.__successfulUpgrades)!==3)throw Error(`${mode}: keyboard did not apply exactly one upgrade per choice`);
  if(errors.length)throw Error(`${mode}: browser errors ${errors.join('; ')}`);
  results.push({mode,cards:3,sameRow:true,inputs:mobile?['touch','Enter','Space']:['mouse','Enter','Space'],upgradeSuccesses:3,errors});
  await page.close();
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
