import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[],directory=process.env.BUGGO_QA_REPORT_DIR||'reports/defender-respawn';
await mkdir(directory,{recursive:true});
try{for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(process.env.BUGGO_QA_URL||'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{
  const {HomeDefender}=await import('/home-defender/engine.js'),{ActorBatchRenderer}=await import('/home-defender/actor-batch-renderer.js'),start=HomeDefender.prototype.start,sync=ActorBatchRenderer.prototype.sync;
  HomeDefender.prototype.start=function(...args){const r=start.apply(this,args);window.__qaGame=this;this.spawnEdge=()=>{};return r;};
  ActorBatchRenderer.prototype.sync=function(actors,...args){window.__qaActors=actors;return sync.call(this,actors,...args);};
 });
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').click();
 await page.evaluate(()=>{const e=window.__qaGame.spawnEnemy('fly',-4,2);e.speed=0;});
 await page.waitForFunction(()=>window.__qaActors?.some(a=>a.userData.type==='fly'));
 await page.evaluate(()=>{window.__qaOld=window.__qaActors.find(a=>a.userData.type==='fly');window.__qaGame.damageEnemy(window.__qaGame.enemies[0],100,'electric');});
 await page.waitForFunction(()=>window.__qaOld.rotation.z>.1);
 await page.waitForFunction(()=>!window.__qaActors.some(a=>a===window.__qaOld));
 await page.evaluate(()=>{const e=window.__qaGame.spawnEnemy('fly',-4,2);e.speed=0;});
 await page.waitForFunction(()=>window.__qaActors.some(a=>a===window.__qaOld));
 const state=await page.evaluate(()=>({reused:true,rootRotation:window.__qaOld.rotation.toArray().slice(0,3),bodyTilt:[window.__qaOld.userData.actor.rotation.x,window.__qaOld.userData.actor.rotation.z],healthVisible:window.__qaOld.userData.healthFill.parent.visible}));
 if(state.rootRotation.some(v=>Math.abs(v)>1e-8)||state.bodyTilt.some(v=>Math.abs(v)>1e-8)||!state.healthVisible)throw Error('Respawn still carries death tilt');
 await page.screenshot({path:`${directory}/upright-${width}.png`});results.push({width,...state,errors});await page.close();
}await writeFile(`${directory}/qa.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results));if(results.some(r=>r.errors.length))process.exitCode=1;
}finally{await browser.close();}
