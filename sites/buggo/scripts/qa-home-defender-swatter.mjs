import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
   const splice=Array.prototype.splice;
   Array.prototype.splice=function(...args){
    const removed=splice.apply(this,args);
    if(removed.some(event=>event?.type==='attack'&&event.weapon==='electric'))window.__buggoSwatterAttack=performance.now();
    return removed;
   };
  });
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();
  await page.locator('.defender-overlay').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.__buggoSwatterAttack,undefined,{timeout:15000});
  await mkdir('reports/home-defender',{recursive:true});
  await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-swatter-impact.png`});
  const result={mobile,attackAgeMs:await page.evaluate(()=>Math.round(performance.now()-window.__buggoSwatterAttack)),errors};
  console.log(JSON.stringify(result));
  if(errors.length||result.attackAgeMs>400)process.exitCode=1;
  await page.close();
 }
}finally{await browser.close();}
