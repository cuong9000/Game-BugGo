import assert from 'node:assert/strict';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('reports/spider-task-06/screens',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const firstLevel=Number(process.env.FOREST_START||11),resume=firstLevel!==11||process.env.FOREST_MOBILE_ONLY==='1',output=resume?'input-resume-results.json':'input-results.json';
async function project(p,point){return p.evaluate(p=>{const r=document.querySelector('.hub-surface canvas').getBoundingClientRect(),b=JSON.parse(document.querySelector('.spider-game').dataset.bounds),a=r.width/r.height,t=Math.tan(39*Math.PI/360),d=Math.max((b.maxY-b.minY)*.52/.76/2,((b.maxX-b.minX)*.52/2+.18)/a)/t+.4;return [r.left+r.width/2+(p[0]-(b.minX+b.maxX)/2)*.52/(d*t*a)*r.width/2,r.top+r.height/2-(p[1]-(b.minY+b.maxY)/2)*.52/(d*t)*r.height/2];},point);}
try{for(const mobile of (process.env.FOREST_MOBILE_ONLY==='1'?[true]:[false,true])){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.addInitScript(firstLevel=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked:firstLevel,stars:Array(50).fill(0),best:Array(50).fill(0)})),firstLevel);await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>r.abort());await p.goto('http://127.0.0.1:4173/?developer=1');
 // Test-only read-only reference to the live puzzle, used to aim physical gestures at moving bubbles.
 await p.evaluate(async()=>{const{SpiderPuzzle}=await import('/spider/engine.js'),start=SpiderPuzzle.prototype.start;SpiderPuzzle.prototype.start=function(...args){window.__inputPuzzle=this;return start.apply(this,args);};});
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const s=p.locator('[data-house-surface]');await s.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await s.focus();for(const key of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(key);const panel=p.locator('[data-spider-map]');await panel.waitFor({state:'visible'});await p.locator(`[data-spider-level="${firstLevel}"]`).click();const cdp=mobile?await p.context().newCDPSession(p):null,solved=[];
 for(let id=firstLevel;id<=20;id++){
  if(id===firstLevel)await p.locator('[data-spider=start]').click();await p.waitForFunction(id=>window.__inputPuzzle?.state==='playing'&&window.__inputPuzzle.level===id,id);const actions=await p.evaluate(()=>structuredClone(window.__inputPuzzle.spec.solution.actions));let offset=0;
  for(const [i,action] of actions.entries()){
   if(action.kind==='cut'){
    const anchor=await p.evaluate(id=>window.__inputPuzzle.ropes.find(r=>r.id===id).anchor,action.id),a=await project(p,[anchor[0]-.5,anchor[1]-.1]),b=await project(p,[anchor[0]+.5,anchor[1]-.1]);
    await p.waitForFunction(t=>window.__inputPuzzle.tick>=t,Math.max(0,action.tick+offset-1));
    if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b);await p.mouse.up();}
   }else{
    await p.waitForFunction(t=>window.__inputPuzzle.tick>=t,Math.max(0,action.tick+offset-1));
    const point=await p.evaluate(id=>{const o=window.__inputPuzzle.objects.find(o=>o.id===id);return [o.x,o.y];},action.id),xy=await project(p,point);
    if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xy[0],y:xy[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else await p.mouse.click(...xy);
   }
   if(i===0&&action.tick===0)offset=await p.evaluate(()=>window.__inputPuzzle.trace[0]?.tick??0);
  }
  await p.waitForFunction(()=>['won','lost'].includes(window.__inputPuzzle.state));const state=await p.evaluate(()=>({state:window.__inputPuzzle.state,stars:window.__inputPuzzle.result?.stars,trace:window.__inputPuzzle.trace,loss:window.__inputPuzzle.lossReason,tick:window.__inputPuzzle.tick,config:structuredClone(window.__inputPuzzle.spec)}));
  await writeFile('reports/spider-task-06/input-partial.json',JSON.stringify({completed:results,current:{mobile,solved,latest:{id,...state}},complete:false},null,2));
  await p.screenshot({path:`reports/spider-task-06/screens/${mobile?'touch':'mouse'}-${id}.png`});assert.equal(state.state,'won',JSON.stringify({mobile,id,...state}));assert.equal(state.stars,3,JSON.stringify({mobile,id,...state}));solved.push({id,...state});
  await p.locator('[data-spider=next]').click();await p.waitForFunction(id=>window.__inputPuzzle?.level===id+1&&window.__inputPuzzle.state==='playing',id);
 }
 await cdp?.detach();assert.deepEqual(errors,[]);results.push({mobile,solved,chapterTransition:'20 -> 21',errors});await writeFile(`reports/spider-task-06/${output}`,JSON.stringify(results,null,2));console.log(JSON.stringify({mobile,solved:solved.length,errors}));await p.close();
}}finally{await browser.close();}
