import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,readFile} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const shortRound=(await readFile('public/mosquito/heist-engine.js','utf8')).replace('seconds:120','seconds:6');
const results=[];
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  await page.route('**/mosquito/heist-engine.js',route=>route.fulfill({contentType:'text/javascript',body:shortRound}));
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-mosquito=start]').waitFor({timeout:10000});
  await mkdir('reports/mosquito',{recursive:true});await page.screenshot({path:`reports/mosquito/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-mosquito=start]').click();await page.locator('.mosquito-overlay').waitFor({state:'hidden'});
  await page.keyboard.down('KeyW');await page.waitForTimeout(1100);await page.keyboard.up('KeyW');
  const feed=page.locator('[data-mosquito=feed]');const box=await feed.boundingBox();
  await page.waitForFunction(()=>!document.querySelector('[data-mosquito=feed]')?.disabled,{timeout:2000});
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();
  await page.keyboard.down('KeyS');await page.waitForTimeout(1000);await page.keyboard.up('KeyS');
  const score=Number(await page.locator('[data-mosquito-score]').textContent());
  if(mobile){
   const joystick=await page.locator('.mosquito-stick').boundingBox();
   await page.mouse.move(joystick.x+joystick.width/2,joystick.y+joystick.height/2);
   await page.mouse.down();await page.mouse.move(joystick.x+joystick.width/2+25,joystick.y+joystick.height/2);await page.waitForTimeout(180);await page.mouse.up();
   const up=await page.locator('[data-mosquito=up]').boundingBox();
   await page.mouse.move(up.x+up.width/2,up.y+up.height/2);await page.mouse.down();await page.waitForTimeout(120);await page.mouse.up();
   await page.locator('[data-mosquito=dash]').click();
   const look=await page.locator('.mosquito-look').boundingBox();
   await page.mouse.move(look.x+look.width*.6,look.y+look.height*.5);await page.mouse.down();await page.mouse.move(look.x+look.width*.65,look.y+look.height*.5);await page.mouse.up();
   await page.waitForTimeout(450);
  }
  await page.screenshot({path:`reports/mosquito/${mobile?'mobile':'desktop'}.png`});
  await page.keyboard.press('Escape');await page.locator('[data-mosquito=resume]').waitFor();
  const frozen=await page.locator('[data-mosquito-time]').textContent();await page.waitForTimeout(650);
  if(await page.locator('[data-mosquito-time]').textContent()!==frozen)throw Error('Pause timer advanced');
  await page.locator('[data-mosquito=resume]').click();
  await page.locator('[data-mosquito=ranking]').waitFor({timeout:10000});
  await page.screenshot({path:`reports/mosquito/${mobile?'mobile':'desktop'}-over.png`});
  await page.locator('[data-mosquito=restart]').click();
  await page.locator('[data-mosquito=ranking]').waitFor({timeout:10000});
  await page.locator('[data-mosquito=home]').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,score,frozen,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length||result.score<=0))process.exitCode=1;
}finally{await browser.close();}
