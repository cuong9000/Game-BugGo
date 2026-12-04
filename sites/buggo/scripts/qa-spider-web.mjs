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
  await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-spider=start]').waitFor({timeout:15000});
  await mkdir('reports/spider',{recursive:true});
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-spider=start]').click();await page.locator('.spider-overlay').waitFor({state:'hidden'});
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-playing.png`});
  await page.locator('[data-spider=pause]').click();await page.locator('[data-spider=resume]').waitFor();
  await page.locator('[data-spider=resume]').click();
  const box=await page.locator('.spider-input').boundingBox();
  let cut=false;
  for(const fraction of mobile?[.38,.4,.42,.44,.46]:[.25,.27,.29,.31,.33]){
   const y=box.y+box.height*fraction,x=box.x+box.width/2;
   await page.mouse.move(x-55,y);await page.mouse.down();await page.mouse.move(x+55,y,{steps:8});await page.mouse.up();
   if(Number(await page.locator('[data-spider-cuts]').textContent())>0){cut=true;break;}
  }
  if(!cut)throw new Error(`Swipe did not cut a rope on ${mobile?'mobile':'desktop'}`);
  await page.locator('[data-spider=next]').waitFor({timeout:7000});
  const starText=await page.locator('.spider-stars').textContent();
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-win.png`});
  await page.locator('[data-spider=next]').click();await page.locator('[data-spider=start]').waitFor();
  const nextLevel=await page.locator('[data-spider-level="2"]').getAttribute('aria-current');
  await page.locator('[data-spider=start]').click();await page.locator('[data-spider=restart]').click();
  if(await page.locator('[data-spider-cuts]').textContent()!=='0')throw Error('Restart retained cuts');
  await page.locator('.hub-home').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,starText,nextLevel,overflow,errors});await page.close();
 }
 console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length||result.nextLevel!=='true'))process.exitCode=1;
}finally{await browser.close();}
