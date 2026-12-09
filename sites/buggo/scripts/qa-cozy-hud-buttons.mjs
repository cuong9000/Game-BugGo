import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/cozy-hud-buttons',{recursive:true});
try{for(const [width,height]of [[1440,900],[390,844],[320,640]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));
 await page.route('**/api/leaderboard?*',r=>r.fulfill({json:{entries:[]}}));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
 const check=async()=>{const styles=await page.locator('.hub-tool:visible').evaluateAll(nodes=>nodes.map(n=>{const c=getComputedStyle(n),r=n.getBoundingClientRect();return {action:n.dataset.hud,bg:c.backgroundImage,radius:c.borderRadius,shadow:c.boxShadow,inside:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight};}));assert.ok(styles.length);assert.ok(styles.every(s=>s.bg.includes('linear-gradient')&&s.radius==='999px'&&s.shadow.includes('inset')&&s.inside),JSON.stringify(styles));return styles;};
 const hub=await check();await page.screenshot({path:`reports/cozy-hud-buttons/${width}-house.png`});
 await page.locator('[data-hud=sound]').click();await page.locator('[data-hud=sound]').click();
 await page.locator('[data-hud=leaderboard]').click();await page.locator('#dialog[open]').waitFor();await page.locator('#dialog [data-close]').click();
 await page.locator('[data-hud=profile]').click();await page.locator('#dialog[open]').waitFor();await page.locator('#dialog [data-close]').click();
 await page.locator('[data-hud=settings]').click();await page.locator('[data-hub-settings][open]').waitFor();await page.locator('[data-hud=close-settings]').click();
 let selected=1;
 for(const[key,index,start]of [['mouse',0,'[data-mouse=start]'],['gecko',1,'[data-arena-action=start]'],['roach',2,'[data-roach=start]'],['spider',3,'[data-spider=start]'],['defender',4,'[data-defender=start]'],['ant',5,'[data-ant=start]']]){
  await surface.focus();await page.keyboard.press(Math.floor(index/3)?'ArrowUp':'ArrowDown');for(let n=0;n<(index%3-selected%3+3)%3;n++)await page.keyboard.press('ArrowRight');selected=index;await page.keyboard.press('Enter');
  if(key==='spider'){await page.locator('[data-spider-level="1"]').click();}
  await page.locator(start).click();await page.locator('.hub-game-pause:not([hidden]):not(:disabled)').waitFor();
  const controls=await check();await page.screenshot({path:`reports/cozy-hud-buttons/${width}-${key}.png`});
  await page.locator('[data-hud=pause]').click();
  const resume=page.locator(key==='gecko'?'[data-pause-action=resume]':`[data-${{mouse:'mouse',roach:'roach',spider:'spider',defender:'defender',ant:'ant'}[key]}=resume]`);
  await resume.waitFor();await resume.click();await page.locator('.hub-game-pause:not([hidden]):not(:disabled)').waitFor();
  await page.locator('.hub-home').evaluate(b=>b.click());await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  results.push({width,height,game:key,controls,pauseClicked:true,home:true});
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({width,games:6,hub:hub.length,errors}));await page.close();
}await writeFile('reports/cozy-hud-buttons/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
