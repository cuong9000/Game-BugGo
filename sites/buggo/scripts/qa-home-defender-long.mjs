import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const mobile=process.argv.includes('--mobile'),prefix=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const surface=page.locator('[data-house-surface]');
 await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 await surface.focus();await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
 await page.locator('[data-defender=start]').click();
 await page.waitForTimeout(4500);await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${prefix}-combat.png`});
 const deadline=Date.now()+90000;
 while(Date.now()<deadline){
  await page.locator('[data-defender=next], [data-defender=restart], [data-defender=upgrade]').first().waitFor({timeout:Math.max(1000,deadline-Date.now())});
  if(await page.locator('[data-defender=upgrade]').count()){await page.locator('[data-defender=upgrade]').first().click();continue;}
  break;
 }
 const state=await page.locator('[data-defender=next]').count()?'shop':'gameOver';
 const seconds=await page.locator('[data-defender-time]').textContent();
 if(!mobile){await page.mouse.move(0,0);await page.waitForTimeout(240);}
 await mkdir('reports/home-defender',{recursive:true});
 await page.screenshot({path:`reports/home-defender/${prefix}-${state}.png`});
 if(state==='shop'){
  if(await page.locator('.defender-inventory-slot').count()!==6)throw Error('Shop must display six equipment slots');
  const offers=page.locator('.defender-shop-item').filter({has:page.locator('[data-defender=buy]')});
  if(await offers.count()!==4)throw Error('Shop must display four purchasable offers');
  for(const offer of await offers.all()){
   if(await offer.locator('.defender-shop-kind .defender-item-type-icon').count()!==1)throw Error('Offer type icon is missing');
   if(await offer.locator('.defender-shop-art .defender-item-art').count()!==1)throw Error('Offer item art is missing');
   if(!/^× \d+$/.test((await offer.locator('.defender-shop-price').textContent()).trim()))throw Error('Offer crystal price format is invalid');
   if(await offer.locator('.defender-shop-lock').count()!==1)throw Error('Offer lock icon is missing');
   const border=await offer.evaluate(element=>getComputedStyle(element).borderTopColor);
   if(!border||border==='rgba(0, 0, 0, 0)')throw Error('Offer level border is missing');
  }
  if(await page.locator('.defender-card--shop .defender-actions button').count()!==2)throw Error('Shop footer must have two actions');
  if(await page.locator('.defender-shop-refresh').count()!==1)throw Error('Refresh control is missing below item grid');
  const firstOffer=page.locator('.defender-shop-item').first();
  if(mobile){await firstOffer.click();if(!await firstOffer.evaluate(node=>node.classList.contains('is-inspected')))throw Error('Touch item details did not open');}
  else{await firstOffer.hover();await page.waitForFunction(()=>getComputedStyle(document.querySelector('.defender-shop-item .defender-shop-tooltip')).opacity==='1',null,{timeout:1000});}
  await firstOffer.locator('[data-defender=lock]').click();
  if(await firstOffer.locator('[data-defender=lock]').getAttribute('aria-pressed')!=='true')throw Error('Item lock did not persist');
  const lockedName=await firstOffer.locator('.defender-shop-name').textContent();
  const beforeRefresh=Number(await page.locator('[data-defender-coins]').textContent());
  await page.locator('[data-defender=reroll]').click();
  await page.waitForFunction(expected=>document.querySelector('[data-defender-resource="crystal"]')?.dataset.resourceValue===String(expected),beforeRefresh-3,{timeout:1000});
  await page.waitForFunction(expected=>Number(document.querySelector('[data-defender-coins]').textContent)===expected,beforeRefresh-3,{timeout:1500});
  const enterAnimation=await page.locator('.defender-shop-grid .defender-shop-item').first().evaluate(node=>getComputedStyle(node).animationName);
  const spinAnimation=await page.locator('.defender-shop-refresh>svg').first().evaluate(node=>getComputedStyle(node).animationName);
  if(!mobile&&(enterAnimation!=='defender-shop-enter'||spinAnimation!=='defender-shop-spin'))throw Error('Refresh animations are missing');
  if(mobile&&(enterAnimation!=='none'||spinAnimation!=='none'))throw Error('Reduced motion did not disable refresh animations');
  if(await firstOffer.locator('[data-defender=lock]').getAttribute('aria-pressed')!=='true'||await firstOffer.locator('.defender-shop-name').textContent()!==lockedName)throw Error('Locked offer changed after refresh');
  const coinsBefore=await page.locator('[data-defender-coins]').textContent();
  await page.locator('[data-defender=select-slot]').first().click();
  if(await page.locator('[data-defender-coins]').textContent()!==coinsBefore)throw Error('Selecting an empty slot charged crystals');
  if(await page.locator('[data-defender=select-slot][aria-pressed=true]').count()!==1)throw Error('Empty equipment slot did not select');
  await page.locator('[data-defender=select-slot][aria-pressed=true]').click();
  const pet=page.locator('.defender-shop-item').filter({hasText:'Nhận nuôi Tắc kè'});
  if(await pet.count()!==1)throw Error('Pet purchase offer missing from first shop');
  await pet.locator('[data-defender=buy]').click();
  if(!mobile){await page.locator('.defender-shop-flyer').waitFor({state:'visible',timeout:1000});await page.locator('.defender-shop-flyer').waitFor({state:'hidden',timeout:1500});}
  else if(await page.locator('.defender-shop-flyer').count())throw Error('Reduced motion should skip purchase flight');
  await page.locator('[data-defender-pet]').waitFor({state:'visible',timeout:2000});
  await page.screenshot({path:`reports/home-defender/${prefix}-shop-after-buy.png`});
  await page.locator('[data-defender=next]').click();
  if(await page.locator('.defender-overlay').isVisible())throw Error('Next wave did not start');
  await page.waitForTimeout(250);await page.screenshot({path:`reports/home-defender/${prefix}-with-pet.png`});
  await page.keyboard.press('Escape');await page.locator('[data-defender=restart]').click();
  await page.locator('.defender-overlay').waitFor({state:'hidden'});
  await page.locator('[data-defender-pet]').waitFor({state:'hidden',timeout:2000});
 }else{
  await page.locator('[data-defender=restart]').click();
  if(await page.locator('.defender-overlay').isVisible())throw Error('Restart did not start');
 }
 console.log(JSON.stringify({mobile,state,seconds,errors}));
 if(errors.length)process.exitCode=1;
}finally{await browser.close();}
