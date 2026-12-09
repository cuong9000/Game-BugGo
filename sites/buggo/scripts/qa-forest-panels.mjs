import {panelArt} from '../public/framework/forest-panels.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];await mkdir('reports/forest-panels',{recursive:true});
try{for(const [width,height]of(process.env.BUGGO_QA_COMPACT?[[320,640],[844,390]]:[[1440,900],[390,844]])){
const page=await browser.newPage({viewport:{width,height},reducedMotion:process.env.BUGGO_QA_COMPACT?'no-preference':'reduce'}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));
await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
await page.evaluate(async()=>{window.__games={};for(const[key,Engine]of [['ant',(await import('/ants/engine.js')).Colony],['mouse',(await import('/mouse/combat-racing.js')).CombatRacing],['spider',(await import('/spider/engine.js')).SpiderPuzzle],['defender',(await import('/home-defender/engine.js')).HomeDefender],['roach',(await import('/cockroach/runner-engine.js')).RoachRunner]]){const step=Engine.prototype.step;Engine.prototype.step=function(...args){window.__games[key]=this;return step.apply(this,args);};}});
const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');let selected=1;
for(const[key,index,start]of [['mouse',0,'[data-mouse=start]'],['gecko',1,'[data-arena-action=start]'],['ant',5,'[data-ant=start]'],['spider',3,'[data-spider=start]'],['defender',4,'[data-defender=start]'],['roach',2,'[data-roach=start]']]){
await surface.focus();await page.keyboard.press(Math.floor(index/3)?'ArrowUp':'ArrowDown');for(let i=0,n=(index%3-selected%3+3)%3;i<n;i++)await page.keyboard.press('ArrowRight');selected=index;await page.keyboard.press('Enter');await page.locator(start).waitFor({timeout:15000});
async function inspect(mode){const panel=page.locator(`[data-game-panel=${mode}][data-panel-game=${key}]`);await panel.waitFor();await panel.locator('img').evaluate(i=>i.decode());await page.waitForTimeout(650);
const info=await panel.evaluate(c=>{const r=c.getBoundingClientRect(),img=c.querySelector('img'),a=img.getBoundingClientRect();return{art:img.getAttribute('src'),loaded:img.naturalWidth>1000,rect:{left:r.left,right:r.right,top:r.top,bottom:r.bottom,artTop:a.top},inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&a.top>=0,buttons:[...c.querySelectorAll('button')].map(b=>({text:b.textContent.trim(),height:b.getBoundingClientRect().height})),home:c.querySelectorAll('[data-defender=home],[data-mouse=home],[data-ant=home],[data-roach=home],[data-spider=home]').length};});
assert.equal(info.art,panelArt(key,mode));assert.ok(info.loaded);assert.ok(info.inside,JSON.stringify({key,mode,width,height,...info}));assert.equal(info.home,0);assert.ok(info.buttons.every(b=>b.height>=44));assert.equal(await page.locator('.hub-home').isVisible(),false);await page.screenshot({path:`reports/forest-panels/${width}x${height}-${key}-${mode}.png`});results.push({key,mode,width,height,...info});}
await inspect('ready');
if(key==='defender')assert.equal(await page.locator('.defender-visual-settings').isVisible(),false);
if(key==='spider'){await page.locator('[data-spider=map]').click();await page.locator('[data-spider-map]').waitFor({state:'visible'});assert.equal(await page.locator('.hub-home').isVisible(),true);await page.locator('[data-spider-map] [data-spider-level="1"]').click();await page.locator(start).waitFor();}
await page.locator(start).click();
async function playing(){await page.waitForFunction(key=>key==='gecko'?document.querySelector('[data-arena-state]')?.dataset.arenaState==='playing':window.__games[key]?.state==='playing',key);}
await playing();await page.locator('.hub-game-pause').click();await inspect('paused');
const frame=key==='gecko'?page.frames().find(f=>/\/(classic|arena-engine)\.html/.test(f.url())):null;
const read=()=>frame?frame.evaluate(()=>window.buggoArena.time??window.buggoArena.remaining):page.evaluate(key=>{const g=window.__games[key];return g.tick??g.time??g.remaining;},key);
const before=await read();await page.waitForTimeout(250);assert.equal(await read(),before);
if(key==='defender')assert.equal(await page.locator('.defender-visual-settings').isVisible(),true);
await page.locator(key==='gecko'?'[data-pause-action=resume]':`[data-${key}=resume]`).click();await playing();
await page.locator('.hub-game-pause').click();await page.locator(key==='gecko'?'[data-pause-action=restart]':`[data-${key}=restart]`).click();await playing();
// Leave using the existing gameplay Home navigation; Defender hides it globally.
if(key==='defender'){await page.evaluate(()=>{const g=window.__games.defender;g.player.invulnerable=0;g.player.dodge=0;g.hurt(9999);});await page.locator('[data-defender=exit]').click();}
else await page.locator('.hub-home').click();
await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');console.log(JSON.stringify({key,width,height,pass:true}));
}
assert.deepEqual(errors,[]);await page.close();
}await writeFile(`reports/forest-panels/${process.env.BUGGO_QA_COMPACT?'compact-results':'results'}.json`,JSON.stringify(results,null,2));}finally{await browser.close();}
