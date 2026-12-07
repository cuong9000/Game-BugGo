import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const mobile of [false,true]){
  const mode=mobile?'mobile':'desktop',page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;HomeDefender.prototype.spawnEdge=function(){};HomeDefender.prototype.start=function(...args){const ok=start.apply(this,args);if(ok)window.__qaDefender=this;return ok;};});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();await page.locator('.defender-overlay').waitFor({state:'hidden'});
  const crystal=page.locator('[data-defender-resource="crystal"]'),score=page.locator('[data-defender-resource="score"]');
  if(await page.locator('.defender-resource').count()!==2||await page.locator('.defender-hud-stat').count())throw Error(`${mode}: old vertical stat layout remains`);
  if(await page.locator('.defender-resource button,.defender-hud [data-defender-hp]').count()||!await page.locator('.hub-game-pause').isVisible())throw Error(`${mode}: external Pause is missing or compact HUD controls remain`);
  for(const counter of [crystal,score]){
   const bar=await counter.boundingBox(),icon=await counter.locator('.defender-resource-icon').boundingBox();
   if(!bar||!icon||icon.height<=bar.height||icon.x>=bar.x||await counter.locator('.defender-resource-art').count()!==1)throw Error(`${mode}: icon does not protrude from horizontal bar`);
   if((await counter.textContent()).trim()!=='0')throw Error(`${mode}: counter contains a visible text label`);
  }
  const heights=await Promise.all([crystal,score].map(counter=>counter.evaluate(node=>node.getBoundingClientRect().height)));
  if(Math.abs(heights[0]-heights[1])>1)throw Error(`${mode}: counters have different heights`);
  const layout=await page.evaluate(()=>{
   const rect=selector=>{const box=document.querySelector(selector).getBoundingClientRect();return {left:box.left,right:box.right,top:box.top,bottom:box.bottom,centerY:box.top+box.height/2,centerX:box.left+box.width/2};};
   return {logo:rect('.hub-logo'),home:rect('.hub-home'),crystal:rect('[data-defender-resource="crystal"]'),score:rect('[data-defender-resource="score"]'),wave:rect('[data-defender-wave-timer]'),viewport:innerWidth};
  });
  if(layout.crystal.left<=layout.logo.right||layout.score.right>=layout.home.left||Math.abs(layout.crystal.centerY-layout.home.centerY)>8||Math.abs(layout.score.centerY-layout.home.centerY)>8)throw Error(`${mode}: resources are not in the logo/Home row: ${JSON.stringify(layout)}`);
  if(layout.wave.top<layout.home.bottom+4||Math.abs(layout.wave.centerX-layout.viewport/2)>2)throw Error(`${mode}: Wave bar is not centered below the top row: ${JSON.stringify(layout)}`);
  await page.evaluate(()=>{window.__qaDefender.coins=75;window.__qaDefender.book.award('qa:score',1200);});
  await page.waitForFunction(()=>document.querySelector('[data-defender-resource="score"]')?.dataset.resourceValue==='1200',null,{timeout:1500});
  const animations=await page.locator('.defender-resource-art').evaluateAll(nodes=>nodes.map(node=>node.getAnimations().length));
  if(mobile&&animations.some(Boolean)||!mobile&&animations.some(count=>count<1))throw Error(`${mode}: icon animation does not respect reduced motion`);
  if(!mobile){await page.waitForTimeout(75);const interim=Number(await score.locator('b').textContent());if(interim<=0||interim>=1200)throw Error(`Score did not count up: ${interim}`);}
  await page.waitForFunction(()=>document.querySelector('[data-defender-coins]')?.textContent==='75'&&document.querySelector('[data-defender-score]')?.textContent==='1200',null,{timeout:2000});
  await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${mode}-resource-counters.png`});
  await page.evaluate(()=>{window.__qaDefender.coins=20;});
  await page.waitForFunction(()=>document.querySelector('[data-defender-resource="crystal"]')?.dataset.resourceValue==='20',null,{timeout:1500});
  if(!mobile){await page.waitForTimeout(60);const interim=Number(await crystal.locator('b').textContent());if(interim>=75||interim<=20)throw Error(`Crystal spending did not count down: ${interim}`);}
  await page.waitForFunction(()=>document.querySelector('[data-defender-coins]')?.textContent==='20',null,{timeout:2000});
  await page.evaluate(()=>{window.__qaDefender.coins=970;window.__qaDefender.book.award('qa:more',118800);});
  await page.waitForFunction(()=>document.querySelector('[data-defender-coins]')?.textContent==='970'&&document.querySelector('[data-defender-score]')?.textContent==='120000',null,{timeout:2500});
  await page.setViewportSize({width:320,height:640});await page.waitForTimeout(100);
  const boxes=await page.locator('.defender-top-resources>*').evaluateAll(nodes=>nodes.map(node=>{const rect=node.getBoundingClientRect();return {left:rect.left,right:rect.right};}));
  if(boxes.some((box,index)=>index&&box.left<boxes[index-1].right-1))throw Error(`${mode}: compact counters overlap: ${JSON.stringify(boxes)}`);
  const compactBounds=await page.evaluate(()=>({logo:document.querySelector('.hub-logo').getBoundingClientRect().right,home:document.querySelector('.hub-home').getBoundingClientRect().left,first:document.querySelector('[data-defender-resource="crystal"]').getBoundingClientRect().left,last:document.querySelector('[data-defender-resource="score"]').getBoundingClientRect().right,wave:document.querySelector('[data-defender-wave-timer]').getBoundingClientRect().left}));
  if(compactBounds.first<=compactBounds.logo||compactBounds.last>=compactBounds.home||compactBounds.wave<0)throw Error(`${mode}: top row overlaps logo/Home at 320px: ${JSON.stringify(compactBounds)}`);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  if(overflow||errors.length)throw Error(`${mode}: overflow or browser errors: ${JSON.stringify({overflow,errors})}`);
  await page.screenshot({path:`reports/home-defender/${mode}-resource-counters-compact.png`});
  results.push({mode,heights,animations,crystal:'970',score:'120000',overflow,errors});
  await page.close();
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
