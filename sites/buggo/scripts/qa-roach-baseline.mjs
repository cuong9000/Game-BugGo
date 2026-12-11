import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const sourceCommit='5ab3345',historical=file=>execFileSync('git',['show',`${sourceCommit}:sites/buggo/${file}`],{encoding:'utf8'});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));
 for(const file of ['public/cockroach/game.js','public/cockroach/runner-engine.js','public/cockroach/game.css'])await p.route('**/'+file.slice(7),r=>r.fulfill({contentType:file.endsWith('.css')?'text/css':'text/javascript',body:historical(file)}));
 await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{const {RoachRunner}=await import('/cockroach/runner-engine.js');const step=RoachRunner.prototype.step;RoachRunner.prototype.step=function(){window.__roach=this;return step.call(this);};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
 await p.locator('[data-roach=start]').click();await p.waitForFunction(()=>window.__roach?.state==='playing');
 await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);await p.keyboard.press('Space');await p.waitForTimeout(250);
 await p.screenshot({path:'reports/cockroach-upgrade/before-desktop.png'});
 await p.waitForFunction(()=>window.__roach?.state==='over',{},{timeout:120000});
 const result=await p.evaluate(()=>({time:__roach.time,distance:__roach.distance,score:__roach.score,level:__roach.level,trace:__roach.trace,canvas:document.querySelectorAll('canvas').length}));
 await writeFile('reports/cockroach-upgrade/baseline.json',JSON.stringify({...result,sourceCommit,errors},null,2));console.log(JSON.stringify({...result,sourceCommit,errors}));
}finally{await browser.close();}
