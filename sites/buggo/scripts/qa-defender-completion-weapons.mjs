import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'../.taste-skill/playwright-core/index.mjs');
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const directory=process.env.GEAR_REPORT??'reports/defender-completion-weapons';
await mkdir(directory,{recursive:true});
try{for(const [width,height]of [[1440,900],[390,844],[320,640],[844,390]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];let scorePosts=0;
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await page.route('**/api/scores',r=>{scorePosts++;return r.fulfill({json:{rank:1}});});
 await page.addInitScript(()=>{window.__contexts=new Set();const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2')window.__contexts.add(this);return get.call(this,type,...args);};});
 await page.goto(process.env.BUGGO_URL??'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){const r=start.apply(this,args);window.__game=this;this.spawnEdge=()=>{};return r;};});
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').click();await page.waitForFunction(()=>window.__game?.state==='playing');
 await page.evaluate(async()=>{const g=window.__game,{WEAPONS}=await import('/home-defender/config.js');g.coins=200;g.weapons.push({type:'electric',level:1,cooldown:0});g.finishWave();g.shop=[['electric','common',10],['gun','legendary',25],['spray','rare',20],['zapper','rare',25]].map(([id,rarity,cost])=>({type:'weapon',id,rarity,cost,name:WEAPONS[id].name,locked:false}));});
 await page.locator('.defender-card--shop .defender-completion-header').waitFor();
 const shop=await page.locator('.defender-card--shop').evaluate(async card=>{await Promise.all([...card.querySelectorAll('img')].map(img=>img.decode()));const r=card.getBoundingClientRect(),a=card.querySelector('[data-defender=merge]').getBoundingClientRect(),b=card.querySelector('[data-defender=reroll]').getBoundingClientRect();return {forest:!!card.querySelector('.game-popup-3d--forest'),slots:card.querySelectorAll('.defender-inventory-slot').length,weaponImages:card.querySelectorAll('.defender-weapon-art img').length,sameToolbar:card.querySelector('[data-defender=merge]').parentElement===card.querySelector('[data-defender=reroll]').parentElement,sameRow:Math.abs(a.top+a.height/2-b.top-b.height/2)<3,footerOnlyNext:[...card.querySelectorAll('.game-popup-actions button')].map(b=>b.dataset.defender),inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight};});
 if(!shop.inside){await page.screenshot({path:`${directory}/${width}x${height}-overflow.png`});console.log(await page.locator('.defender-card--shop').evaluate(c=>({card:c.getBoundingClientRect().toJSON(),parts:[...c.querySelectorAll('.game-popup-3d,.game-popup-inner,.game-popup-header,.game-popup-content,.game-popup-actions')].map(n=>({cls:n.className,rect:n.getBoundingClientRect().toJSON()}))})));}
 assert.ok(shop.forest&&shop.sameToolbar&&shop.sameRow&&shop.inside&&!shop.overflow,JSON.stringify(shop));assert.equal(shop.slots,6);assert.ok(shop.weaponImages>=4);assert.deepEqual(shop.footerOnlyNext,['next']);
 await page.screenshot({path:`${directory}/${width}x${height}-shop.png`});
 const offer=page.locator('[data-shop-index="0"]');
 await offer.focus();await page.keyboard.press('Enter');assert.equal(await offer.evaluate(n=>n.classList.contains('is-inspected')),true);
 await page.keyboard.press('Enter');
 await page.locator('[data-defender=lock][data-index="1"]').click();const locked=await page.evaluate(()=>({...window.__game.shop[1]}));
 const beforeRefresh=await page.evaluate(()=>window.__game.coins);await page.locator('[data-defender=reroll]').click();assert.equal(await page.evaluate(()=>window.__game.coins),beforeRefresh-3);assert.deepEqual(await page.evaluate(()=>window.__game.shop[1]),locked);
 await page.locator('[data-defender=buy][data-index="1"]').click();assert.equal(await page.evaluate(()=>window.__game.coins),beforeRefresh-3-25);assert.ok(await page.evaluate(()=>window.__game.weapons.some(w=>w.type==='gun'&&w.level===3)));
 await page.locator('[data-defender=merge]').click();assert.deepEqual(await page.evaluate(()=>window.__game.weapons.filter(w=>w.type==='electric').map(w=>w.level)),[2]);assert.equal(await page.locator('.defender-inventory .defender-slot-main img[src$="electric-2.webp"]').count(),1);
 await page.locator('[data-defender=inspect-slot][data-slot="0"]').click();
 await page.locator('.defender-inventory-slot.is-inspected').waitFor();
 await page.locator('[data-defender=inspect-slot][data-slot="0"]').click();
 const sale=await page.evaluate(()=>({before:window.__game.coins,refund:window.__game.resaleValue(window.__game.weapons.findIndex(w=>w.type==='gun'))}));
 await page.locator('[data-defender=request-sell][data-slot="2"]').click();await page.locator('[data-defender=confirm-sell]').click();assert.equal(await page.evaluate(()=>window.__game.coins),sale.before+sale.refund);
 await page.locator('[data-defender=next]').click();await page.waitForFunction(()=>window.__game?.state==='playing'&&window.__game.wave===2);
 for(const type of ['electric','spray','swatter','vacuum','zapper','wind','trap','gun']){
  await page.evaluate(type=>{const g=window.__game;g.weapons=[{type,level:3,cooldown:0}];g.events.push({type:'attack',weapon:type,visualLevel:3,from:{x:0,z:0},x:1,z:0,range:4});},type);await page.waitForTimeout(110);
 }
 await page.screenshot({path:`${directory}/${width}x${height}-gameplay.png`});
 await page.evaluate(()=>{const g=window.__game;g.wave=10;g.spawnBoss();g.kill(g.boss);});await page.locator('.defender-completion-cup').waitFor();
 const victory=await page.locator('.defender-completion-card').evaluate(card=>{const r=card.getBoundingClientRect();return {forest:!!card.querySelector('.game-popup-3d--forest'),actions:[...card.querySelectorAll('.game-popup-actions button')].map(b=>b.dataset.defender),inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight};});assert.ok(victory.forest&&victory.inside,JSON.stringify(victory));assert.deepEqual(victory.actions,['restart','ranking']);
 await page.screenshot({path:`${directory}/${width}x${height}-victory.png`});
 await page.locator('[data-defender=restart]').click();await page.waitForFunction(()=>window.__game.state==='playing'&&window.__game.wave===1&&window.__game.score===0&&window.__game.waveTick>0);
 const initial=await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics());
 for(let i=0;i<3;i++){await page.evaluate(()=>window.__game.finishWave());await page.locator('.defender-shop-toolbar').waitFor();await page.locator('[data-defender=next]').click();await page.waitForFunction(()=>window.__game.state==='playing'&&window.__game.waveTick>0);}
 const final=await page.evaluate(()=>({contexts:window.__contexts.size,diagnostics:document.querySelector('.defender-game').defenderDiagnostics()}));assert.equal(final.contexts,1);assert.deepEqual(final.diagnostics.weaponResources,initial.weaponResources);assert.equal(final.diagnostics.render.textures,initial.render.textures);assert.equal(scorePosts,0);assert.deepEqual(errors,[]);
 results.push({width,height,shop,victory,buy:true,lock:true,reroll:true,merge:true,sell:true,next:true,weaponTypesRendered:8,contexts:final.contexts,weaponResources:final.diagnostics.weaponResources,textures:final.diagnostics.render.textures,scorePosts,errors});console.log(JSON.stringify({width,height,pass:true}));await writeFile(directory+'/results.json',JSON.stringify(results,null,2));await page.close();
}}finally{await browser.close();}
