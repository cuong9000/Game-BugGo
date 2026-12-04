import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const mobile=process.argv.includes('--mobile'),prefix=mobile?'mobile':'desktop';
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  const original=Crypto.prototype.getRandomValues;
  Crypto.prototype.getRandomValues=function(array){if(array instanceof Uint32Array&&array.length===1){array[0]=2;return array;}return original.call(this,array);};
  const splice=Array.prototype.splice;
  Array.prototype.splice=function(...args){const removed=splice.apply(this,args);if(removed.some(event=>event?.type==='attack'&&event.weapon==='electric'&&event.visualLevel===2))window.__buggoLevel2Attack=performance.now();return removed;};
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
 const first=page.locator('.defender-inventory-slot').nth(0),last=page.locator('.defender-inventory-slot').nth(5);
 if(await first.locator('.defender-slot-main .defender-weapon-art[data-weapon-level="1"] svg').getAttribute('fill')!=='none')throw Error('Basic weapon is not unfilled');
 await last.locator('[data-defender=select-slot]').click();
 const electric=page.locator('.defender-shop-item').filter({hasText:'Vợt muỗi điện'});
 if(await electric.count()!==1)throw Error('Seeded duplicate electric weapon is missing');
 await electric.locator('[data-defender=buy]').click();
 await page.locator('.defender-shop-flyer').waitFor({state:'hidden',timeout:1500});
 if(await last.locator('[data-defender=inspect-slot]').count()!==1)throw Error('Duplicate weapon did not enter the selected sixth slot');
 await page.locator('[data-defender=merge]').click();
 if(mobile){if(await first.locator('.defender-evolution-old').count())throw Error('Reduced motion should skip merge animation');}
 else{await first.locator('.defender-evolution-old').waitFor({state:'visible',timeout:1000});
  await mkdir('reports/home-defender',{recursive:true});
  await page.screenshot({path:'reports/home-defender/desktop-weapon-evolving.png'});
  await first.locator('.defender-evolution-old').waitFor({state:'hidden',timeout:1600});}
 if(await last.locator('[data-defender=select-slot]').count()!==1)throw Error('Merged weapon did not leave the sixth slot empty');
 if(await first.locator('[data-defender=inspect-slot]').count()!==1)throw Error('First slot moved after merge');
 if(!/rgb\(33, 150, 83\)/.test(await first.evaluate(node=>getComputedStyle(node).borderTopColor)))throw Error('Merged Level 2 slot did not turn green');
 if(await first.locator('.defender-slot-main .defender-weapon-art[data-weapon-level="2"] .defender-weapon-surface').count()!==1)throw Error('Merged weapon art did not gain a green fill');
 if(mobile)await first.locator('[data-defender=inspect-slot]').click();else await first.locator('[data-defender=inspect-slot]').hover();
 if(!/Cấp 2/.test(await first.locator('.defender-slot-tooltip').textContent()))throw Error('Merged weapon tooltip did not update level');
 await mkdir('reports/home-defender',{recursive:true});
 await page.screenshot({path:`reports/home-defender/${prefix}-inventory-merged.png`});
 await page.locator('[data-defender=next]').click();
 await page.waitForFunction(()=>window.__buggoLevel2Attack,undefined,{timeout:15000});
 await page.screenshot({path:`reports/home-defender/${prefix}-weapon-level2-attack.png`});
 console.log(JSON.stringify({mobile,mergedLevel:2,slotCount:await page.locator('.defender-inventory-slot').count(),errors}));
 if(errors.length)process.exitCode=1;
}finally{await browser.close();}
