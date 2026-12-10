import assert from 'node:assert/strict';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/spider-task-05/screens',{recursive:true});
async function enter(p){await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>r.abort());await p.goto('http://127.0.0.1:4173/?developer=1');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();for(const key of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(key);await p.locator('[data-spider=start]').waitFor();}
async function project(p,point){return p.evaluate(p=>{const r=document.querySelector('.hub-surface canvas').getBoundingClientRect(),b=JSON.parse(document.querySelector('.spider-game').dataset.bounds),a=r.width/r.height,t=Math.tan(39*Math.PI/360),d=Math.max((b.maxY-b.minY)*.52/.76/2,((b.maxX-b.minX)*.52/2+.18)/a)/t+.5-.1;return [r.left+r.width/2+(p[0]-(b.minX+b.maxX)/2)*.52/(d*t*a)*r.width/2,r.top+r.height/2-(p[1]-(b.minY+b.maxY)/2)*.52/(d*t)*r.height/2];},point);}
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await enter(p);
 const solved=[];const cdp=mobile?await p.context().newCDPSession(p):null;
 for(let id=1;id<=10;id++){
  const spec=await p.evaluate(async id=>{const{SPIDER_LEVELS}=await import('/spider/levels.js');return SPIDER_LEVELS[id-1];},id);
  if(id===1)await p.locator('[data-spider=start]').click();await p.waitForFunction(()=>document.querySelector('.spider-game')?.dataset.spiderState==='playing');let offset=0;
  for(const [i,action]of spec.solution.actions.entries()){
   await p.waitForFunction(t=>Number(document.querySelector('.spider-game')?.dataset.spiderTick)>=t,Math.max(0,action.tick+offset-1));const rope=spec.ropes.find(r=>r.id===action.id);const a=await project(p,[rope.anchor[0]-.5,rope.anchor[1]-.10]),b=await project(p,[rope.anchor[0]+.5,rope.anchor[1]-.10]);
   if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b);await p.mouse.up();}
   if(i===0&&action.tick===0)offset=Number(await p.locator('.spider-game').getAttribute('data-spider-tick'));
  }
  await p.waitForFunction(()=>['won','lost'].includes(document.querySelector('.spider-game')?.dataset.spiderState));assert.equal(await p.locator('.spider-game').getAttribute('data-spider-state'),'won',`mobile${mobile} level${id}`);assert.equal(await p.locator('.spider-game').getAttribute('data-spider-stars'),'3',`mobile${mobile} level${id}`);solved.push(id);
  if([1,4,8,10].includes(id))await p.screenshot({path:`reports/spider-task-05/screens/${mobile?'touch':'mouse'}-win-${id}.png`});
  await p.locator('[data-spider=next]').click();await p.waitForFunction(id=>document.querySelector('.spider-game')?.dataset.spiderLevel===String(id+1)&&document.querySelector('.spider-game')?.dataset.spiderState==='playing',id);
 }
 await cdp?.detach();assert.deepEqual(errors,[]);results.push({mobile,solved,errors});console.log(JSON.stringify(results.at(-1)));await p.close();
}await writeFile('reports/spider-task-05/input-results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
