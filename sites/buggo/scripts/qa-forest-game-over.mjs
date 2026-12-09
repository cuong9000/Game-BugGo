import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const{chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href),browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const games=[['mouse',0,'[data-mouse=start]'],['gecko',1,'[data-arena-action=start]'],['ant',5,'[data-ant=start]'],['spider',3,'[data-spider=start]'],['defender',4,'[data-defender=start]'],['roach',2,'[data-roach=start]']];
await mkdir('reports/forest-game-over',{recursive:true});
try{for(const [width,height]of(process.env.BUGGO_QA_COMPACT?[[320,640],[844,390]]:[[1440,900],[390,844]])){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,reducedMotion:process.env.BUGGO_QA_MOTION?'no-preference':'reduce'}),errors=[],posts=[];let round=0;
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('**/api/me',r=>r.fulfill({json:{user:{id:'qa-forest',name:'QA'},googleEnabled:false}}));
 await page.route('**/api/rounds',r=>r.fulfill({json:{id:'qa-'+(++round),seed:42}}));
 await page.route('**/api/scores',async r=>{posts.push(r.request().postDataJSON());await new Promise(resolve=>setTimeout(resolve,80));await r.fulfill({json:{rank:1,score:0}});});
 await page.route('**/api/leaderboard?*',r=>r.fulfill({json:{entries:[],best:0}}));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{
  window.__games={};window.__endGame=null;window.__expected={};Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.__sharedText=text;}},configurable:true});
  const classes=[['ant',(await import('/ants/engine.js')).Colony],['mouse',(await import('/mouse/combat-racing.js')).CombatRacing],['spider',(await import('/spider/engine.js')).SpiderPuzzle],['defender',(await import('/home-defender/engine.js')).HomeDefender],['roach',(await import('/cockroach/runner-engine.js')).RoachRunner]];
  for(const[key,Engine]of classes){const step=Engine.prototype.step;Engine.prototype.step=function(...args){window.__games[key]=this;const r=step.apply(this,args);if(window.__endGame===key&&this.state==='playing'){
   window.__endGame=null;if(this.book)this.book.award('qa-forest-score',432);else if(key==='ant')this.score=432;
   if(key==='ant'){this.life=0;this.finish();}else if(key==='mouse')this.finish();else if(key==='spider')this.lose('timeout');else if(key==='defender'){this.player.invulnerable=0;this.player.dodge=0;this.hurt(9999);}else{this.life=1;this.invulnerable=0;this.hit({kind:'box',lane:0});}
   window.__expected[key]=key==='spider'?this.stars.filter(s=>s.collected).length+'/3':this.score.toLocaleString('vi-VN');
  }return r;};}
 });
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');let selected=1;
 async function select(index){await surface.focus();await page.keyboard.press(Math.floor(index/3)?'ArrowUp':'ArrowDown');const shifts=(index%3-selected%3+3)%3;for(let i=0;i<shifts;i++)await page.keyboard.press('ArrowRight');selected=index;await page.keyboard.press('Enter');}
 async function end(key){if(key==='gecko'){const frame=page.frames().find(f=>/\/(classic|arena-engine)\.html/.test(f.url()));await frame.evaluate(()=>window.buggoArena.advance(80));await page.waitForFunction(()=>document.querySelector('[data-game-over]')?.open);const expected=await frame.evaluate(()=>window.buggoArena.result.score.toLocaleString('vi-VN'));await page.evaluate(expected=>{window.__expected.gecko=expected;},expected);}else{await page.evaluate(key=>{window.__endGame=key;},key);}
  await page.locator('.forest-result-card[data-game-result]').waitFor();await page.locator('[data-game-result] .forest-result-art img').evaluate(img=>img.decode());await page.waitForTimeout(800);
 }
 for(const[key,index,start]of games){
  if(process.env.BUGGO_QA_GAME&&process.env.BUGGO_QA_GAME!==key)continue;
  await select(index);await page.locator(start).waitFor({timeout:15000}).catch(async error=>{await page.screenshot({path:'reports/forest-game-over/failure.png'});console.log(JSON.stringify({key,errors,text:await page.locator('body').innerText()}));throw error;});await page.locator(start).click();
  if(key==='gecko')await page.waitForFunction(()=>document.querySelector('[data-arena-state]')?.dataset.arenaState==='playing');else await page.waitForFunction(key=>window.__games[key]?.state==='playing',key);
  await end(key);
  const ui=await page.evaluate(key=>{const c=document.querySelector('.forest-result-card[data-game-result]'),r=c.getBoundingClientRect(),img=c.querySelector('img'),a=img.getBoundingClientRect();return{key,score:c.querySelector('[data-result-score]').textContent,expected:window.__expected[key],image:img.getAttribute('src'),imageLoaded:img.complete&&img.naturalWidth>1000,buttons:[...c.querySelectorAll('button')].map(b=>({text:b.textContent.trim(),action:b.dataset.resultAction??b.dataset.defender,height:b.getBoundingClientRect().height})),homeButtons:c.querySelectorAll('[data-arena-action=home],[data-ant=home],[data-roach=home],[data-mouse=home],[data-spider=home],[data-defender=home]').length,inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&a.top>=0,rect:{top:r.top,bottom:r.bottom,artTop:a.top},overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight};},key);
  assert.deepEqual(ui.buttons.slice(0,3).map(b=>b.action),key==='spider'?['restart','exit','extra']:['restart','exit','ranking']);
  assert.equal(ui.score,ui.expected);assert.ok(ui.imageLoaded&&ui.image.includes(key==='defender'?'home-defender':key));assert.equal(ui.homeButtons,0);assert.equal(await page.locator('.hub-home').isVisible(),false);assert.ok(ui.inside&&!ui.overflow,JSON.stringify(ui));assert.ok(ui.buttons.every(b=>b.height>=44));
  await page.screenshot({path:`reports/forest-game-over/${width}x${height}-${key}.png`});
  if(['ant','roach'].includes(key)){await page.locator('[data-result-action=ranking]').click();await page.locator(`[data-${key}=result]`).click();await page.locator('.forest-result-card[data-game-result]').waitFor();}
  if(['gecko','mouse'].includes(key)){const gameId={gecko:'hungry-gecko',mouse:'cheese-heist',spider:'spider-web-master'}[key];await page.locator('[data-result-action=ranking]').click();await page.locator('#dialog[open] [data-ranking-game="'+gameId+'"][aria-selected=true]').waitFor();await page.locator('#dialog [data-close]').click();await page.locator('.forest-result-card[data-game-result]').waitFor();}
  if(key==='defender'){await page.locator('[data-defender=ranking]').click();await page.locator('[data-defender=result]').click();await page.locator('.forest-result-card[data-game-result]').waitFor();}
  if(key==='gecko')assert.equal(ui.buttons.length,3);
  if(key==='spider'){await page.locator('[data-result-action=extra]').click();await page.locator('[data-spider-map]').waitFor({state:'visible'});assert.equal(await page.locator('.hub-home').isVisible(),true);await page.locator('[data-spider-map] [data-spider-level="1"]').click();await page.locator(start).click();await page.waitForFunction(()=>window.__games.spider?.state==='playing');await end(key);}
  await page.locator(key==='defender'?'[data-defender=restart]':'[data-result-action=restart]').click();
  if(key==='gecko')await page.waitForFunction(()=>document.querySelector('[data-arena-state]')?.dataset.arenaState==='playing');else await page.waitForFunction(key=>window.__games[key]?.state==='playing',key);
  await end(key);await page.locator(key==='defender'?'[data-defender=exit]':'[data-result-action=exit]').evaluate(b=>{b.click();b.click();});await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');assert.equal(await page.locator('.forest-result-card').count(),0);
  results.push({width,height,...ui,replay:true,exitToHouse:true});console.log(JSON.stringify({width,height,key,pass:true}));
 }
 assert.equal(new Set(posts.map(p=>p.id)).size,posts.length);assert.deepEqual(errors,[]);console.log(JSON.stringify({width,height,games:6,posts:posts.length,errors}));await page.close();
}await writeFile('reports/forest-game-over/'+(process.env.BUGGO_QA_GAME?process.env.BUGGO_QA_GAME+'-layout-results.json':process.env.BUGGO_QA_COMPACT?'compact-results.json':'results.json'),JSON.stringify(results,null,2));}finally{await browser.close();}
