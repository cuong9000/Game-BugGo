import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
await mkdir('reports/spider-task-07/screens',{recursive:true});
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
 await p.addInitScript(()=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked:21,stars:Array(50).fill(0),best:Array(50).fill(0)})));
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>r.abort());await p.goto('http://127.0.0.1:4173/?developer=1');
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const s=p.locator('[data-house-surface]');await s.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await s.focus();for(const key of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(key);await p.locator('[data-spider-map]').waitFor({state:'visible'});await p.locator('[data-spider-level="21"]').click();await p.locator('[data-spider=start]').click();await p.waitForTimeout(100);await p.screenshot({path:`reports/spider-task-07/screens/${mobile?'mobile':'desktop'}-scenery-preview.png`});await p.close();
}}finally{await browser.close();}
