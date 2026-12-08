import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(process.env.BUGGO_PLAYWRIGHT_PATH?pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href:'../.taste-skill/playwright-core/index.mjs');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/defender-exit',{recursive:true});
try{for(const [width,height,reduced]of(process.env.BUGGO_QA_LANDSCAPE?[[844,390,false]]:[[1440,900,false],[390,844,false],[320,640,true],[844,390,false]])){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'}),errors=[],saved=[],rounds=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.addInitScript(()=>{window.__audio=[];const Audio=window.AudioContext;window.AudioContext=class extends Audio{constructor(...args){super(...args);window.__audio.push(this);}};window.__contexts=new Set();const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){if(kind==='webgl2'||kind==='webgl')window.__contexts.add(this);return get.call(this,kind,...args);};});
 await page.route('**/api/me',r=>r.fulfill({json:{user:{id:'qa-defender-exit',name:'QA'},googleEnabled:false}}));
 await page.route('**/api/rounds',r=>{const id='qa-round-'+(rounds.length+1);rounds.push(id);return r.fulfill({json:{id,seed:42}});});
 await page.route('**/api/scores',async r=>{saved.push(r.request().postDataJSON());await new Promise(resolve=>setTimeout(resolve,400));await r.fulfill({json:{rank:1}});});
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{const{HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){window.__qaGame=this;return start.apply(this,args);};});
 const s=page.locator('[data-house-surface]');await s.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await s.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').waitFor();
 const samples=[];
 for(let cycle=0;cycle<5;cycle++){
  assert.equal(await page.locator('.hub-home').isVisible(),false);
  const readyRender=await page.locator('.defender-game').evaluate(root=>root.defenderDiagnostics().render);
  await page.locator('[data-defender=start]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing');
  await page.evaluate(()=>{window.__sessionAudio=window.__audio.at(-1);const g=window.__qaGame;g.completed=1;g.wave=2;g.book.award('qa-result',2450);g.player.invulnerable=0;g.player.dodge=0;g.hurt(10000);});
  await page.locator('.defender-card--result').waitFor();await page.waitForTimeout(800);
  await page.locator('.forest-result-art img').evaluate(img=>img.decode());
  const ui=await page.evaluate(()=>{const c=document.querySelector('.defender-card--result'),r=c.getBoundingClientRect(),m=c.querySelector('.forest-result-art img'),mr=m.getBoundingClientRect();return{rect:{top:r.top,bottom:r.bottom,height:r.height,artTop:mr.top},score:c.querySelector('[data-result-score]').textContent,waves:c.querySelector('.forest-result-waves').textContent,buttons:[...c.querySelectorAll('button')].map(b=>({text:b.textContent,action:b.dataset.defender,height:b.getBoundingClientRect().height})),inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&mr.top>=0,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight,artLoaded:m.complete&&m.naturalWidth>1000,popupCanvases:c.querySelectorAll('canvas').length};});
  assert.equal(ui.score,'2.450');assert.equal(ui.waves,'1 MÀN');assert.deepEqual(ui.buttons.map(b=>b.action),['restart','exit']);assert.deepEqual(ui.buttons.map(b=>b.text.trim()),['CHƠI LẠI','THOÁT GAME']);assert.ok(ui.buttons.every(b=>b.height>=44));assert.ok(ui.inside&&!ui.overflow&&ui.artLoaded,JSON.stringify({width,height,ui}));assert.equal(ui.popupCanvases,0);
  if(!cycle)await page.screenshot({path:`reports/defender-exit/${width}x${height}.png`});
  if(cycle===0){await page.locator('[data-defender=restart]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing'&&window.__qaGame.completed===0&&window.__qaGame.score===0);await page.evaluate(()=>{const g=window.__qaGame;g.player.invulnerable=0;g.player.dodge=0;g.hurt(10000);});await page.locator('.defender-card--result').waitFor();}
  await page.evaluate(()=>{window.__retired=window.__qaGame;window.__oldRoot=document.querySelector('.defender-game');window.__oldTime=window.__retired.time;});
  // Same-turn double activation proves the exit/save guard while the POST is pending.
  await page.locator('[data-defender=exit]').evaluate(button=>{button.click();button.click();});await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await page.waitForTimeout(500);
  const state=await page.evaluate(()=>({retiredStopped:window.__retired.time===window.__oldTime,house:document.querySelector('.hub-stage').dataset.houseState,gameGone:!document.querySelector('.defender-game'),oldDetached:!window.__oldRoot.isConnected,contexts:window.__contexts.size,closedAudio:window.__sessionAudio?.state==='closed',best:localStorage.getItem('buggo.home-defender.local.best'),popupCount:document.querySelectorAll('.game-popup-3d').length}));
  assert.ok(state.retiredStopped&&state.gameGone&&state.oldDetached&&state.closedAudio,JSON.stringify(state));assert.equal(state.house,'HOUSE_OVERVIEW');assert.equal(state.contexts,1);assert.equal(state.popupCount,0);assert.equal(state.best,'2450');assert.equal(rounds.length,cycle+2);assert.equal(saved.length,cycle+2);assert.equal(new Set(saved.map(s=>s.id)).size,saved.length);samples.push({...state,readyRender});
  if(!cycle)await page.screenshot({path:`reports/defender-exit/${width}x${height}-home.png`});
  if(cycle<4){await s.focus();await page.keyboard.press('Enter');await page.locator('[data-defender=start]').waitFor();await page.waitForTimeout(500);}
 }
 assert.equal(new Set(samples.slice(1).map(s=>s.readyRender.textures)).size,1);assert.equal(new Set(samples.slice(1).map(s=>s.readyRender.geometries)).size,1);
 await s.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');await page.locator('[data-spider=start]').waitFor();assert.equal(await page.locator('.hub-home').isVisible(),false);await page.locator('[data-spider=start]').click();await page.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing');assert.equal(await page.locator('.hub-home').isVisible(),true);await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');assert.deepEqual(errors,[]);results.push({width,height,reduced,cycles:5,replay:true,otherGameHomeVisible:true,uiSamples:samples,scorePosts:saved.length,uniqueScorePosts:new Set(saved.map(s=>s.id)).size,errors});await page.close();
}await writeFile('reports/defender-exit/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(({width,height,cycles,scorePosts,errors})=>({width,height,cycles,scorePosts,errors}))));}finally{await browser.close();}
