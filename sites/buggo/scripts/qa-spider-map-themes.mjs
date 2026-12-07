import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
  await mkdir('reports/spider',{recursive:true});
  for(const level of [5,15,25,35,45]){
    const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(unlocked=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked})),level);
    await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
    const surface=page.locator('[data-house-surface]');
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
    await surface.focus();await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
    await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
    await page.locator('[data-spider-map]').waitFor({timeout:15000});
    await page.waitForTimeout(1200);
    const caption=await page.locator('.trail-caption b').textContent();
    const nodes=await page.locator('[data-spider-level]').count();
    await page.screenshot({path:`reports/spider/map-world-${Math.ceil(level/10)}.png`});
    results.push({level,caption,nodes,errors});
    await page.close();
  }
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.errors.length||item.nodes<10||item.nodes>30))process.exitCode=1;
}finally{await browser.close();}
