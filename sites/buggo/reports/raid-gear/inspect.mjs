import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const phase=process.argv[2]||'after',dir='reports/raid-gear/';
try{
for(const width of [1440,390]){
 const mobile=width<650,errors=[];
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,160));errors.push(m.text().slice(0,160))}});
 await p.route('**/api/**',r=>r.fulfill({json:{user:null,googleEnabled:false,entries:[]}}));
 await p.goto('http://127.0.0.1:4174/?houseStats=1');
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 await p.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js');const start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){window.__game=this;const result=start.apply(this,args);this.spawnEdge=()=>{};return result;};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();for(const k of ['ArrowUp','Enter'])await p.keyboard.press(k);
 const shot=async(name,clip)=>{await p.waitForTimeout(300);await p.screenshot({path:dir+phase+'-'+width+'-'+name+'.jpg',quality:95,clip});};
 await p.locator('[data-defender=start]').click();await p.waitForFunction(()=>window.__game?.state==='playing');
 await p.waitForTimeout(490);await shot('playing');
 const metrics=await p.evaluate(async()=>{let n=0;const t=performance.now();while(performance.now()-t<1200){await new Promise(requestAnimationFrame);n++}return {...houseStats(),fps:+(1000*n/(performance.now()-t)).toFixed(1),diagnostics:document.querySelector('.defender-game').defenderDiagnostics()}});
 console.log(width,metrics.fps,metrics.calls,metrics.triangles);
 await p.evaluate(async()=>{const g=__game,{WEAPONS}=await import('/home-defender/config.js');g.coins=250;g.finishWave();g.shop=['electric','spray','swatter','vacuum'].map(id=>({type:'weapon',id,rarity:'common',cost:10,name:WEAPONS[id].name,locked:false}));});
 await p.locator('.defender-card--shop').waitFor();await p.evaluate(()=>Promise.all([...document.querySelectorAll('.defender-weapon-art img')].map(i=>i.decode())));await shot('shop');
 await p.locator('[data-defender=next]').click();
 await p.waitForFunction(()=>__game.state==='playing'&&__game.wave===2);
 const types=['electric','spray','swatter','vacuum','zapper','wind','trap','gun'];
 for(const type of types){
  await p.evaluate(type=>{const g=__game;g.weapons=[{type,level:1,cooldown:0}];g.events.push({type:'attack',weapon:type,visualLevel:1,from:{x:0,z:0},x:0,z:1,range:1});},type);
  await p.waitForTimeout(250);
  if(!mobile)await shot(type,{x:604,y:316,width:232,height:234});
 }
 await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await writeFile(dir+phase+'-'+width+'.json',JSON.stringify({metrics,errors},null,2));assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}