import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const directory='reports/defender-upgrade';await mkdir(directory,{recursive:true});
async function enter(page){const s=page.locator('[data-house-surface]');await s.focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').waitFor();}
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('favicon'))errors.push(m.text().slice(0,250));});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js');const start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){const result=start.apply(this,args);window.__qaDefender=this;return result;};});
  const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await enter(page);
  await page.locator('.defender-visual-settings summary').click();await page.locator('[data-defender-quality]').selectOption('high');
  await page.locator('[data-defender-camera]').uncheck();await page.locator('[data-defender=start]').click();
  await page.evaluate(()=>{const g=window.__qaDefender;g.player.hp=g.player.maxHp=100000;g.coins=1000;g.xp=-1000000;g.spawnEdge=()=>{};g.state='shop';g.shop=[{type:'weapon',id:'spray',name:'Spray',rarity:'rare',cost:0},{type:'weapon',id:'gun',name:'Gun',rarity:'rare',cost:0},{type:'weapon',id:'zapper',name:'Zapper',rarity:'legendary',cost:0},{type:'pet',id:'pet',name:'Pet',rarity:'common',cost:0}];});
  await page.locator('[data-defender=buy][data-index="0"]').click();await page.locator('[data-defender=buy][data-index="1"]').click();await page.locator('[data-defender=buy][data-index="2"]').click();await page.locator('[data-defender=buy][data-index="3"]').click();
  await page.evaluate(()=>{const g=window.__qaDefender;g.state='playing';g.pet.xp=100;g.syncPetEvolution();g.wave=7;for(const w of g.weapons)if(w.type!=='pet')w.level=3;const types=['mosquito','fly','ant','cockroach','spider','rat','bee'];for(let i=0;i<28;i++){const a=i*Math.PI*2/28,r=1.5+(i%4)*.8,e=g.spawnEnemy(types[i%7],Math.cos(a)*r,Math.sin(a)*r);e.hp=e.maxHp=1000;e.speed=.15;}});
  await page.waitForTimeout(1300);await page.screenshot({path:`${directory}/after-${width}.png`});
  const full=await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics());
  await page.evaluate(()=>{const g=window.__qaDefender,types=['mosquito','fly','ant','cockroach','spider','rat','bee'];for(let i=g.enemies.length;i<75;i++){const a=i*Math.PI*2/75,e=g.spawnEnemy(types[i%7],Math.cos(a)*5,Math.sin(a)*4);e.hp=e.maxHp=1000;e.speed=.15;}g.wave=10;g.spawnBoss();});
  const timing=await page.evaluate(()=>new Promise(resolve=>{let last=0;const samples=[];function frame(t){if(last)samples.push(t-last);last=t;if(samples.length<120)requestAnimationFrame(frame);else{samples.sort((a,b)=>a-b);resolve({medianMs:samples[60],p95Ms:samples[114]});}}requestAnimationFrame(frame);}));
  const stress=await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics());await page.screenshot({path:`${directory}/stress-${width}.png`});
  await page.keyboard.press('Escape');await page.locator('.defender-visual-settings summary').click();await page.locator('[data-defender-quality]').selectOption('low');await page.locator('[data-defender=resume]').click();await page.waitForTimeout(100);
  const low=await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics());
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
  await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const cycles=[];if(width===1440)for(let i=0;i<50;i++){await enter(page);await page.locator('[data-defender=start]').click();await page.waitForTimeout(80);cycles.push(await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics()?.render));await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');}
  await page.screenshot({path:`${directory}/home-restored-${width}.png`});
  const canvases=await page.locator('canvas').count();results.push({width,fixture:'28/75 authored enemies, six-slot Shop purchases, invulnerable QA player; no engine source changes',full,stress,low,timing,cycles,canvases,overflow,errors});
  if(errors.length||overflow||canvases!==1||low.quality!=='low')process.exitCode=1;await page.close();
 }
 await writeFile(`${directory}/qa.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(({cycles,...r})=>({...r,cycles:cycles.length,firstMemory:cycles[5],lastMemory:cycles.at(-1)}))));
}finally{await browser.close();}
