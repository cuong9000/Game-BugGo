import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
   const original=Crypto.prototype.getRandomValues;
   Crypto.prototype.getRandomValues=function(array){if(array instanceof Uint32Array&&array.length===1){array[0]=5;return array;}return original.call(this,array);};
  });
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();
  const deadline=Date.now()+90000;
  while(Date.now()<deadline){
   await page.locator('[data-defender=next], [data-defender=upgrade], [data-defender=restart]').first().waitFor({timeout:Math.max(1000,deadline-Date.now())});
   if(await page.locator('[data-defender=upgrade]').count()){await page.locator('[data-defender=upgrade]').first().click();continue;}
   break;
  }
  await page.locator('[data-defender=next]').waitFor();
  const slotSelector='.defender-inventory-slot';
  if(await page.locator(slotSelector).count()!==6)throw Error('Six equipment slots are not visible');
  const slot0=page.locator(`${slotSelector}:nth-child(1)`),slot4=page.locator(`${slotSelector}:nth-child(5)`);
  const coinsBefore=Number(await page.locator('[data-defender-coins]').textContent());
  await slot4.locator('[data-defender=select-slot]').click();
  if(Number(await page.locator('[data-defender-coins]').textContent())!==coinsBefore)throw Error('Selecting an empty slot spent crystals');
  if(await page.locator('[data-defender=select-slot][aria-pressed=true]').count()!==1)throw Error('Empty slot was not selected');
  const offerIndex=await page.locator('.defender-shop-item').evaluateAll(nodes=>nodes.findIndex(node=>node.dataset.shopType==='weapon'&&!node.querySelector('[data-defender=buy]')?.disabled));
  if(offerIndex<0)throw Error('Seeded shop has no affordable weapon');
  await page.locator('.defender-shop-item').nth(offerIndex).locator('[data-defender=buy]').click();
  if(!mobile){await page.locator('.defender-shop-flyer').waitFor({state:'visible',timeout:1000});await page.locator('.defender-shop-flyer').waitFor({state:'hidden',timeout:1500});}
  if(await slot4.locator('[data-defender=inspect-slot]').count()!==1||await slot0.locator('[data-defender=inspect-slot]').count()!==1)throw Error('Purchased weapon did not enter the selected slot');
  if(await page.locator('[data-defender=select-slot][aria-pressed=true]').count())throw Error('Slot selection remained after purchase');
  await slot4.locator('[data-defender=inspect-slot]').click();
  if(!/Cấp \d+/.test(await page.locator('.defender-slot-details').textContent()))throw Error('Tap/click did not reveal weapon statistics');
  if(!mobile){await slot4.hover();const display=await slot4.locator('.defender-slot-tooltip').evaluate(node=>getComputedStyle(node).display);if(display!=='flex')throw Error('Desktop hover tooltip is missing');}
  await mkdir('reports/home-defender',{recursive:true});
  await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-inventory-details.png`});
  await slot4.locator('[data-defender=request-sell]').click();
  const confirmation=await page.locator('.defender-sale-confirm').textContent();
  const refund=Number(confirmation.match(/(\d+) tinh thể/)?.[1]);
  if(!Number.isFinite(refund)||refund<=0)throw Error('Sale refund is missing before confirmation');
  await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-inventory-confirm.png`});
  const coinsBeforeSale=Number(await page.locator('[data-defender-coins]').textContent());
  await page.locator('[data-defender=cancel-sell]').click();
  if(await slot4.locator('[data-defender=inspect-slot]').count()!==1)throw Error('Cancel removed the weapon');
  await slot4.locator('[data-defender=request-sell]').click();
  await page.locator('[data-defender=confirm-sell]').click();
  await page.waitForFunction(expected=>Number(document.querySelector('[data-defender-coins]').textContent)===expected,coinsBeforeSale+refund);
  if(await slot4.locator('[data-defender=select-slot]').count()!==1||await slot0.locator('[data-defender=inspect-slot]').count()!==1)throw Error('Selling shifted another equipment slot');
  if(await page.locator(slotSelector).count()!==6)throw Error('Empty slot disappeared after sale');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  await page.screenshot({path:`reports/home-defender/${mobile?'mobile':'desktop'}-inventory-slots.png`});
  console.log(JSON.stringify({mobile,offerIndex,refund,overflow,errors}));
  if(overflow||errors.length)process.exitCode=1;
  await page.close();
 }
}finally{await browser.close();}
