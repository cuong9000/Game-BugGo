import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
const shortRound=(await readFile('public/ants/engine.js','utf8')).replace('seconds:120','seconds:3');
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  await page.route('**/ants/engine.js',route=>route.fulfill({contentType:'text/javascript',body:shortRound}));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const stage=page.locator('.hub-stage'),surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  await page.locator('[data-ant=start]').waitFor();
  if(!await page.locator('.ant-mascot').evaluate(async image=>{await image.decode();return image.naturalWidth>0;}))throw Error('Ant portrait did not load');
  await mkdir('reports/ants',{recursive:true});await page.screenshot({path:`reports/ants/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-ant=start]').click();await page.locator('.ant-overlay').waitFor({state:'hidden'});
  await page.keyboard.down('KeyW');await page.waitForTimeout(1500);await page.keyboard.up('KeyW');
  await page.screenshot({path:`reports/ants/${mobile?'mobile':'desktop'}.png`});
  await page.keyboard.press('Escape');await page.locator('[data-ant=resume]').waitFor();
  const before=await page.locator('[data-time]').textContent();await page.waitForTimeout(1100);if(await page.locator('[data-time]').textContent()!==before)throw Error('Pause timer advanced');
  await page.locator('[data-ant=restart]').click();await page.locator('.ant-overlay').waitFor({state:'hidden'});
  const timer=await page.locator('[data-time]').textContent();
  await page.locator('[data-ant=ranking]').waitFor({timeout:8000});
  await page.screenshot({path:`reports/ants/${mobile?'mobile':'desktop'}-over.png`});
  await page.locator('[data-ant=ranking]').click();await page.locator('[data-rank]').waitFor();
  await page.locator('[data-ant=result]').click();
  await page.locator('[data-ant=restart]').click();
  await page.locator('[data-ant=ranking]').waitFor({timeout:8000});
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  await page.locator('[data-ant=home]').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');
  await page.locator('[data-arena-action=start]').waitFor({timeout:10000});
  results.push({mobile,timer,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(r=>r.overflow||r.errors.length))process.exitCode=1;
}finally{await browser.close();}
