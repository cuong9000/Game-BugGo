import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240));});
  await page.goto(process.env.BUGGO_QA_URL||'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');
  await page.locator('[data-mouse=start]').click();
  await page.waitForFunction(()=>Number(document.querySelector('[data-race-speed]')?.textContent)>10);
  await page.keyboard.down('ArrowLeft');await page.waitForTimeout(300);await page.keyboard.up('ArrowLeft');
  const reverse=page.locator('[data-hold=reverse]');
  if(width===390){const box=await reverse.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();}
  else await page.keyboard.down('KeyS');
  await page.waitForFunction(()=>document.querySelector('.race-hud-art')?.dataset.reversing==='true');
  await mkdir('reports/racing-steering',{recursive:true});
  await page.screenshot({path:`reports/racing-steering/reverse-${width}.png`});
  const reverseSpeed=await page.locator('[data-race-speed]').textContent();
  if(width===390)await page.mouse.up();else await page.keyboard.up('KeyS');
  await page.waitForFunction(()=>document.querySelector('.race-hud-art')?.dataset.reversing==='false'&&Number(document.querySelector('[data-race-speed]')?.textContent)>10);
  results.push({width,reverseSpeed,reverseButtonVisible:await reverse.isVisible(),forwardResumed:true,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors});
  await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await page.close();
 }
 await writeFile('reports/racing-steering/qa.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results));if(results.some(r=>r.errors.length||r.overflow||!r.reverseButtonVisible))process.exitCode=1;
}finally{await browser.close();}
