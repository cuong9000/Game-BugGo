import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const dir='reports/mouse-keys/';
import {readFile,writeFile,mkdir} from 'node:fs/promises';import assert from 'node:assert/strict';

await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']}),results=[];
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 await p.goto(process.env.BUGGO_URL||'http://127.0.0.1:4174/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{
  const {CombatRacing}=await import('/mouse/combat-racing.js');
  const start=CombatRacing.prototype.start;
  CombatRacing.prototype.start=function(){window.__race=this;return start.call(this);};
 });
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');

 await surface.focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');
 const start=p.locator('[data-mouse=start]');await start.waitFor();
 if(mobile)await start.tap();else await start.click();
 await p.locator('.race-hud-art:not([hidden])').waitFor();
 const guide=p.locator('.race-shortcuts');
 async function inspect(name){
  const data=await p.evaluate(()=>{
   const keys=Array.from(document.querySelectorAll('[data-shortcut]'),b=>[b.dataset.shortcut,getComputedStyle(b,'::after').content]);
   const tips=Array.from(document.querySelectorAll('.race-shortcuts span')).filter(s=>s.offsetWidth).map(s=>s.innerText);
   const visible=b=>b.offsetWidth&&b.offsetHeight;
   const r=document.querySelector('.race-shortcuts').getBoundingClientRect();
   const collision=Array.from(document.querySelectorAll('.mouse-controls button,.mouse-tip,.race-top,.race-map,.race-position')).filter(visible).filter(b=>{const a=b.getBoundingClientRect();return r.left<a.right&&r.right>a.left&&r.top<a.bottom&&r.bottom>a.top;}).map(b=>b.outerHTML.slice(0,65));
   return {width:innerWidth,height:innerHeight,keys,tips,collision};
  });
  results.push(data);console.log(name,JSON.stringify(data));
  assert.deepEqual(data.collision,[]);
  assert.deepEqual(data.keys.map(([key])=>key).sort(),['A / ←','D / →','S / ↓','Q','F','Shift','E'].sort());
  if(!mobile)assert.ok(data.tips.some(t=>t.includes(name==='launch'?'W / ↑':'Space')));
  assert.ok(data.keys.every(([k,c])=>mobile?c==='none':c===JSON.stringify(k)));
  assert.equal(await guide.isVisible(),!mobile);
  await p.screenshot({path:dir+name+'.jpg',quality:93});
 }
 if(!mobile){
  await inspect('launch');
  await p.waitForFunction(()=>__race.countdown<=0);
  await p.waitForFunction(()=>__race.time>1.4);
  await inspect('desktop');
  await p.waitForFunction(()=>__race.item!==null,null,{timeout:25000});
  await p.waitForTimeout(500);await inspect('pickup');
  await p.keyboard.press('KeyE');await p.waitForFunction(()=>!__race.item);
  assert.ok(await p.evaluate(()=>__race.trace.some(e=>e.kind==='item')));
  for(const [key,steer,throttle] of [['a',-1,0],['ArrowLeft',-1,0],['d',1,0],['ArrowRight',1,0],['s',0,-1],['ArrowDown',0,-1],['w',0,1],['ArrowUp',0,1]]){
   await p.keyboard.down(key);assert.deepEqual(await p.evaluate(()=>[__race.input.steer,__race.input.throttle]),[steer,throttle]);await p.keyboard.up(key);
  }
  await p.keyboard.down('Space');assert.ok(await p.evaluate(()=>__race.input.drift));await p.keyboard.up('Space');
  for(const [key,action] of [['KeyQ','cheeseTurbo'],['KeyF','trick'],['ShiftLeft','nitro'],['ShiftRight','nitro'],['KeyR','reset']]){
   const count=await p.evaluate(()=>__race.trace.length);
   await p.keyboard.press(key);
   assert.deepEqual(await p.evaluate(i=>__race.trace.slice(i).map(e=>e.kind),count),[action]);
  }
  for(const [width,height] of [[1024,768],[768,600],[720,540],[1280,720]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(370);await inspect('pc-'+width);
  }
  await p.keyboard.press('Escape');await p.locator('[data-mouse=resume]').waitFor();
  await p.locator('[data-mouse=resume]').click();
  await p.waitForFunction(()=>__race.state==='playing');
 }else{
  await inspect('touch');await p.setViewportSize({width:844,height:390});await p.waitForTimeout(420);await inspect('touch-wide');
 }
 assert.deepEqual(errors,[]);assert.equal(posts,0);await p.close();
}
 await writeFile(dir+'checks.json',JSON.stringify(results,null,2));
}finally{await browser.close();}
