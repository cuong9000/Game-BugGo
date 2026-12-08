import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const{chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href),browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/defender-player-hit',{recursive:true});
try{for(const mobile of[false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{const{HomeDefender}=await import('/home-defender/engine.js'),{Group}=await import('/house/vendor.js'),start=HomeDefender.prototype.start,update=Group.prototype.updateMatrixWorld;
  HomeDefender.prototype.start=function(...args){window.__qaGame=this;return start.apply(this,args);};window.__hitFrames=[];
  Group.prototype.updateMatrixWorld=function(...args){if(window.__recordHits&&this.name==='defender-player'){const player=this,body=player.getObjectByName('defender-player-body');if(body)window.__hitFrames.push({visible:player.visible&&body.visible,scale:player.scale.toArray(),roll:body.rotation.z,opaque:body.children.filter(n=>n.isMesh).every(n=>!n.material.transparent),hp:window.__qaGame.player.hp});}return update.apply(this,args);};
 });
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing');await page.waitForTimeout(500);
 const initial=await page.evaluate(()=>{window.__recordHits=true;return window.__qaGame.player.hp;});
 assert.equal(initial,50);assert.equal(await page.evaluate(()=>window.__qaGame.player.maxHp),50);
 for(let hit=0;hit<4;hit++){await page.evaluate(()=>{const g=window.__qaGame;g.player.invulnerable=0;g.player.dodge=0;g.hurt(5);});await page.waitForTimeout(140);}
 await page.waitForTimeout(400);const frames=await page.evaluate(()=>{window.__recordHits=false;return window.__hitFrames;});assert.ok(frames.length>=15);assert.ok(frames.every(f=>f.visible&&f.opaque&&f.roll===0&&f.scale.every(s=>s===1)));assert.equal(frames.at(-1).hp,30);
 await page.screenshot({path:`reports/defender-player-hit/${mobile?'mobile':'desktop'}.png`});
 await page.evaluate(()=>{const g=window.__qaGame;g.player.invulnerable=0;g.hurt(50);});await page.locator('.defender-card--result').waitFor();await page.locator('[data-defender=restart]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing'&&window.__qaGame.player.hp===50&&window.__qaGame.player.maxHp===50);
 await page.evaluate(()=>{const g=window.__qaGame;g.player.invulnerable=0;g.player.dodge=0;g.hurt(9999);});await page.locator('[data-defender=exit]').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');assert.deepEqual(errors,[]);results.push({mobile,frames:frames.length,initialHP:initial,maxHP:50,finalHP:frames.at(-1).hp,restartHP:50,playerVisible:true,opaqueBody:true,stableScale:true,noBodyRoll:true,errors});await page.close();
}await writeFile('reports/defender-player-hit/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}finally{await browser.close();}
