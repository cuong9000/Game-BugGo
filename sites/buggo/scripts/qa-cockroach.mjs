import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,readFile} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const testEngine=(await readFile('public/cockroach/runner-engine.js','utf8'))
 .replace('life:3,lanes:','life:1,lanes:')
 .replace('const safeLane=choices[Math.floor(this.random()*choices.length)];','const safeLane=0;')
 .replace('const blocked=this.level>=5&&this.random()<.32?lanes:[lanes[Math.floor(this.random()*lanes.length)]];','const blocked=[1,2];');
const results=[];
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  await page.route('**/cockroach/runner-engine.js',route=>route.fulfill({contentType:'text/javascript',body:testEngine}));
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
  await page.locator('[data-roach=start]').waitFor({timeout:10000});
  await mkdir('reports/cockroach',{recursive:true});await page.screenshot({path:`reports/cockroach/${mobile?'mobile':'desktop'}-runner-ready.png`});
  await page.locator('[data-roach=start]').click();await page.locator('.roach-overlay').waitFor({state:'hidden'});
  await page.waitForTimeout(500);
  const first=Number((await page.locator('[data-distance]').textContent()).replace('m',''));
  if(mobile){
   const box=await page.locator('.roach-input').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-90,y,{steps:4});await page.mouse.up();
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+90,y,{steps:4});await page.mouse.up();
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y-90,{steps:4});await page.mouse.up();
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+90,{steps:4});await page.mouse.up();
   await page.locator('[data-roach=dash]').click();
  }else{
   for(const key of ['ArrowLeft','ArrowRight','Space','ArrowDown','ShiftLeft'])await page.keyboard.press(key);
  }
  await page.screenshot({path:`reports/cockroach/${mobile?'mobile':'desktop'}-runner.png`});
  await page.keyboard.press('Escape');await page.locator('[data-roach=resume]').waitFor();
  const frozen=await page.locator('[data-distance]').textContent();await page.waitForTimeout(650);
  if(await page.locator('[data-distance]').textContent()!==frozen)throw Error('Paused runner advanced');
  await page.locator('[data-roach=resume]').click();
  await page.locator('[data-roach=ranking]').waitFor({timeout:12000});
  await page.screenshot({path:`reports/cockroach/${mobile?'mobile':'desktop'}-runner-over.png`});
  await page.locator('[data-roach=restart]').click();await page.locator('[data-roach=ranking]').waitFor({timeout:12000});
  await page.locator('[data-roach=home]').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,first,frozen,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length||result.first<=0))process.exitCode=1;
}finally{await browser.close();}
