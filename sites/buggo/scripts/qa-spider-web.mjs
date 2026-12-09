import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(()=>localStorage.removeItem('buggo.spider.50-level.progress'));
  await page.reload({waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-spider=start]').waitFor({timeout:15000});
  await page.locator('[data-spider=map]').click();
  await page.locator('[data-spider-map]').waitFor({timeout:15000});
  if(await page.locator('.trail-tools,[data-trail-back],[data-trail-current],[data-trail-sound]').count())throw Error('Removed map toolbar is still present');
  const initialNodes=await page.locator('[data-spider-level]').count();
  if(initialNodes<10||initialNodes>30)throw Error(`Spider map should mount nearby chunks only (got ${initialNodes})`);
  await page.locator('[data-spider-map]').hover();await page.mouse.wheel(0,-5000);await page.waitForTimeout(450);
  const farNodes=await page.locator('[data-spider-level]').count();
  if(farNodes<10||farNodes>30)throw Error(`Spider map should keep the visible chunk window bounded (got ${farNodes})`);
  if(!await page.locator('[data-spider-level="50"]').isDisabled())throw Error('Locked Level 50 became selectable');
  await page.locator('[data-spider-map]').focus();await page.keyboard.press('Home');await page.waitForTimeout(650);
  await page.locator('[data-spider-level="1"]').click();
  await page.locator('[data-spider=start]').waitFor({timeout:15000});
  await mkdir('reports/spider',{recursive:true});
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-ready.png`});
  await page.locator('[data-spider=start]').click();await page.locator('.spider-overlay').waitFor({state:'hidden'});
  if(await page.locator('.spider-game [data-defender-time]').textContent()!=='20s')throw Error('Spider timer did not start at 20 seconds');
  if(await page.locator('.spider-game [data-defender-resource],.spider-game [data-game-level],.spider-game [data-spider=pause]').count())throw Error('Old Spider counters or center buttons are visible');
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-playing.png`});
  await page.locator('[data-hud=pause]').click();await page.locator('[data-spider=resume]').waitFor();
  const frozen=await page.locator('.spider-game [data-defender-time]').textContent();await page.waitForTimeout(1100);
  if(await page.locator('.spider-game [data-defender-time]').textContent()!==frozen)throw Error('Spider timer advanced during pause');
  await page.locator('[data-spider=resume]').click();
  const box=await page.locator('.spider-input').boundingBox();
  let cut=false;
  for(const fraction of mobile?[.38,.4,.42,.44,.46]:[.25,.27,.29,.31,.33]){
   const y=box.y+box.height*fraction,x=box.x+box.width/2;
   await page.mouse.move(x-55,y);await page.mouse.down();await page.mouse.move(x+55,y,{steps:8});await page.mouse.up();
   if(Number(await page.locator('.spider-game').getAttribute('data-spider-cuts'))>0){cut=true;break;}
  }
  if(!cut)throw new Error(`Swipe did not cut a rope on ${mobile?'mobile':'desktop'}`);
  await page.locator('[data-spider=map]').waitFor({timeout:7000});
  const starText=await page.locator('.spider-victory-stars').getAttribute('aria-label');
  await page.screenshot({path:`reports/spider/${mobile?'mobile':'desktop'}-win.png`});
  await page.locator('[data-spider=map]').click();await page.locator('[data-spider-level="2"]').click();await page.locator('[data-spider=start]').waitFor();
  const nextLevel=await page.locator('[data-spider-level="2"]').count();
  await page.locator('[data-spider=start]').click();await page.keyboard.press('KeyR');
  if(await page.locator('.spider-game').getAttribute('data-spider-cuts')!=='0')throw Error('Restart retained cuts');
  if(await page.locator('.spider-game [data-defender-time]').textContent()!=='20s')throw Error('Restart did not reset timer');
  if(!mobile){
   await page.locator('[data-spider=restart]').waitFor({timeout:28000});
   if(!await page.locator('.spider-card h2').textContent().then(text=>text.includes('Hết giờ')))throw Error('Timeout did not show the time-up result');
   if(await page.locator('.spider-game [data-defender-time]').textContent()!=='0s')throw Error('Timeout bar did not reach zero');
  }
  await page.locator('.hub-home').click();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  results.push({mobile,starText,nextLevel,overflow,errors});await page.close();
 }
console.log(JSON.stringify(results,null,2));if(results.some(result=>result.overflow||result.errors.length||result.nextLevel!==1))process.exitCode=1;
}finally{await browser.close();}
