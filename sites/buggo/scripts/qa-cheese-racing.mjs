import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,readFile} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const quick=(await readFile('public/mouse/engine.js','utf8')).replace('countdown:3,laps:2','countdown:1,laps:1');
const results=[];
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  if(mobile)await page.route('**/mouse/engine.js',route=>route.fulfill({contentType:'text/javascript',body:quick}));
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');
  await page.locator('[data-mouse=start]').waitFor({timeout:10000});
  await mkdir('reports/mouse',{recursive:true});await page.screenshot({path:`reports/mouse/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-mouse=start]').click();await page.locator('.mouse-overlay').waitFor({state:'hidden'});
  let touchSpeed=null;
  if(mobile){
   const ga=await page.locator('[data-hold=accelerate]').boundingBox();
   await page.mouse.move(ga.x+ga.width/2,ga.y+ga.height/2);await page.mouse.down();await page.waitForFunction(()=>Number(document.querySelector('[data-mouse-speed]')?.textContent)>0,{},{timeout:12000});
   touchSpeed=Number(await page.locator('[data-mouse-speed]').textContent());await page.mouse.up();
   if(touchSpeed<=0)throw Error('Mobile accelerator did not move the kart');
   await page.keyboard.down('KeyW');
   const left=await page.locator('[data-hold=left]').boundingBox();
   await page.mouse.move(left.x+left.width/2,left.y+left.height/2);await page.mouse.down();await page.waitForTimeout(250);await page.mouse.up();
   await page.waitForTimeout(1350);
  }else{await page.keyboard.down('KeyW');await page.waitForTimeout(5200);}
  await page.keyboard.down('KeyA');await page.keyboard.down('Space');await page.waitForTimeout(850);
  await page.keyboard.up('Space');await page.keyboard.up('KeyA');
  if(mobile)await page.locator('[data-mouse=nitro]').click();else await page.keyboard.press('ShiftLeft');
  await page.screenshot({path:`reports/mouse/${mobile?'mobile':'desktop'}-racing.png`});
  await page.keyboard.press('Escape');await page.locator('[data-mouse=resume]').waitFor();
  const paused=await page.locator('[data-mouse-time]').textContent();await page.waitForTimeout(450);
  if(await page.locator('[data-mouse-time]').textContent()!==paused)throw Error('Pause did not freeze racing time');
  await page.locator('[data-mouse=resume]').click();await page.keyboard.down('KeyW');
  await page.locator('[data-mouse=restart]').waitFor({timeout:60000});await page.keyboard.up('KeyW');
  const score=await page.locator('.mouse-score').textContent();
  await page.screenshot({path:`reports/mouse/${mobile?'mobile':'desktop'}-result.png`});
  await page.locator('[data-mouse=restart]').click();await page.locator('.mouse-overlay').waitFor({state:'hidden'});
  await page.locator('.hub-home').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,score,paused,touchSpeed,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length))process.exitCode=1;
}finally{await browser.close();}
