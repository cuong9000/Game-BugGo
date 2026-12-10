import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const paths=[['gecko',[]],['mouse',['ArrowLeft']],['roach',['ArrowRight']],['spider',['ArrowLeft','ArrowUp']],['defender',['ArrowUp']],['ant',['ArrowRight','ArrowUp']]];
try{for(const mobile of [false,true])for(const [game,keys]of paths){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));let release;const ready=new Promise(r=>release=r);
 await p.route('**/api/me',async r=>{await ready;await r.fulfill({json:{user:null,googleEnabled:false}});});await p.route('**/api/scores',r=>r.abort());await p.goto('http://127.0.0.1:4173/');
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();for(const key of [...keys,'Enter'])await p.keyboard.press(key);
 await p.locator('.hub-game-slot>.game-loading img').waitFor();await p.waitForFunction(()=>document.querySelector('.game-loading img')?.naturalWidth===362);
 const state=await p.locator('.hub-game-slot:has(>.game-loading)').evaluate(el=>{const backdrop=getComputedStyle(el,'::before'),r=el.getBoundingClientRect(),img=getComputedStyle(el.querySelector('img'));return {color:backdrop.backgroundColor,inset:backdrop.inset,bounds:[r.x,r.y,r.width,r.height],viewport:[innerWidth,innerHeight],imageOpacity:img.opacity,imageZ:getComputedStyle(el.firstElementChild).zIndex};});
 assert.equal(state.color,'rgba(0, 0, 0, 0.7)');assert.equal(state.inset,'0px');assert.equal(state.imageOpacity,'1');assert.equal(state.imageZ,'1');assert.deepEqual(state.bounds,[0,0,...state.viewport]);
 if(game==='spider')await p.screenshot({path:`reports/loading-art/${mobile?'mobile':'desktop'}-backdrop70.png`});release();await p.locator('.hub-game-slot>.game-loading').waitFor({state:'hidden'});assert.equal(await p.locator('.hub-game-slot:has(>.game-loading)').count(),0);assert.deepEqual(errors,[]);results.push({game,mobile,...state,removedAfterMount:true,errors});console.log(JSON.stringify({game,mobile,pass:true}));await p.close();
}await writeFile('reports/loading-art/backdrop-results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
