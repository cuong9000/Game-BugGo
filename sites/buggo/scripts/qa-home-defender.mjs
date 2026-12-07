import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').waitFor({timeout:10000});
  if(await page.locator('[data-defender=home]').count())throw Error('Home button is visible on the ready popup');
  if(await page.locator('[data-defender-pet]').isVisible())throw Error('Gecko pet visible before purchase');
  await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-defender=start]').click();await page.locator('.defender-overlay').waitFor({state:'hidden'});
  await page.waitForTimeout(900);
  if(await page.locator('[data-defender-pet]').isVisible())throw Error('Gecko pet appeared without a shop purchase');
  if(mobile){const stick=await page.locator('.defender-joystick').boundingBox();const cdp=await page.context().newCDPSession(page),x=stick.x+stick.width/2,y=stick.y+stick.height/2;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+30,y:y-20,id:1}]});
   await page.waitForTimeout(600);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{await page.keyboard.down('KeyD');await page.waitForTimeout(600);await page.keyboard.up('KeyD');}
  await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-playing.png`});
  await page.keyboard.press('Escape');await page.locator('[data-defender=resume]').waitFor();await page.locator('[data-defender=home]').waitFor({state:'visible'});
  const frozen=await page.locator('[data-defender-time]').textContent();await page.waitForTimeout(400);
  if(await page.locator('[data-defender-time]').textContent()!==frozen)throw Error('Wave timer advanced during pause');
  await page.locator('[data-defender=resume]').click();
  await page.keyboard.press('Escape');await page.locator('[data-defender=restart]').click();
  await page.locator('.defender-overlay').waitFor({state:'hidden'});
  if(Number.parseInt(await page.locator('[data-defender-time]').textContent(),10)<59)throw Error('Restart did not reset the 60-second Wave timer');
  await page.locator('.hub-home').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,frozen,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length))process.exitCode=1;
}finally{await browser.close();}
