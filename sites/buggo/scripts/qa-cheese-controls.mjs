import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const out='reports/cheese-controls-layout';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>r.abort());
 await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');await p.evaluate(async()=>{const {CombatRacing}=await import('/mouse/combat-racing.js');const start=CombatRacing.prototype.start,command=CombatRacing.prototype.command;window.__commands=[];CombatRacing.prototype.start=function(){window.__race=this;return start.call(this);};CombatRacing.prototype.command=function(...args){window.__commands.push(args);return command.apply(this,args);};});await p.locator('[data-mouse=start]').click();
 for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,568],[844,390],[667,375]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(100);
  const data=await p.evaluate(()=>{const q=s=>document.querySelector(s);const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};const buttons=[...q('.mouse-actions').querySelectorAll('button')].filter(e=>getComputedStyle(e).display!=='none');const all=[q('.race-dashboard'),...buttons];return {viewport:[innerWidth,innerHeight],boxes:all.map(box),labels:buttons.map(e=>e.textContent),circles:buttons.map(e=>{const b=box(e);return b.width===b.height&&getComputedStyle(e).borderRadius==='50%';}),clickable:buttons.filter(e=>!e.disabled).every(e=>{const b=box(e),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return hit===e||e.contains(hit);}),overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight};});
  assert.equal(await p.locator('[data-hold=drift]').isVisible(),false);assert.equal(await p.locator('.race-item').count(),0);assert.equal(data.labels.length,4);assert.ok(data.circles.every(Boolean));assert.ok(data.clickable);assert.equal(data.overflow,false);
  for(let i=0;i<data.boxes.length;i++){const a=data.boxes[i];assert.ok(a.x>=0&&a.y>=0&&a.right<=width&&a.bottom<=height,JSON.stringify(data));for(let j=i+1;j<data.boxes.length;j++){const b=data.boxes[j];assert.ok(a.right<=b.x||b.right<=a.x||a.bottom<=b.y||b.bottom<=a.y,'Overlapping controls '+JSON.stringify(data));}}
  await p.screenshot({path:`${out}/${width}x${height}.png`});results.push(data);
 }
 await p.waitForFunction(()=>!!window.__race?.item,{},{timeout:20000});assert.equal(await p.locator('[data-mouse=item]').count(),1);await p.locator('[data-mouse=item]').click();assert.ok(await p.evaluate(()=>window.__commands.some(args=>args[0]?.kind==='item')));assert.equal(await p.evaluate(()=>window.__race.item),null);assert.deepEqual(errors,[]);await fs.writeFile(`${out}/results.json`,JSON.stringify({passed:true,errors,results},null,2));console.log(JSON.stringify({passed:true,viewports:results.map(r=>r.viewport),errors}));
}finally{await browser.close();}
