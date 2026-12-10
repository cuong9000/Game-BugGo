import assert from 'node:assert/strict';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('reports/spider-task-08/screens',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
const firstLevel=Number(process.env.CAVE_START||31),resume=firstLevel!==31||process.env.CAVE_MOBILE_ONLY==='1',output=resume?'input-resume-results.json':'input-results.json';
async function project(p,point){return p.evaluate(p=>{const r=document.querySelector('.hub-surface canvas').getBoundingClientRect(),b=JSON.parse(document.querySelector('.spider-game').dataset.bounds),a=r.width/r.height,t=Math.tan(39*Math.PI/360),d=Math.max((b.maxY-b.minY)*.52/.76/2,((b.maxX-b.minX)*.52/2+.18)/a)/t+.4;return [r.left+r.width/2+(p[0]-(b.minX+b.maxX)/2)*.52/(d*t*a)*r.width/2,r.top+r.height/2-(p[1]-(b.minY+b.maxY)/2)*.52/(d*t)*r.height/2];},point);}
async function aimCut(page,id){return page.evaluate(id=>{
 const game=window.__inputPuzzle,ropes=game.ropes.filter(r=>!r.cut),rope=ropes.find(r=>r.id===id);if(!rope)throw Error(JSON.stringify({reason:'Requested rope already cut',id,level:game.level,tick:game.tick,trace:game.trace,ropes:game.ropes.map(r=>({id:r.id,cut:r.cut}))}));const body=game.bodies.find(b=>b.id===rope.body),a=rope.anchor,b=[body.x,body.y],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1;
 const distance=(p,c,d)=>{const x=d[0]-c[0],y=d[1]-c[1],t=Math.max(0,Math.min(1,((p[0]-c[0])*x+(p[1]-c[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-c[0]-x*t,p[1]-c[1]-y*t);};
 let best;for(const t of [.12,.25,.4,.55,.7,.82]){const p=[a[0]+dx*t,a[1]+dy*t],clearance=Math.min(10,...ropes.filter(r=>r.id!==id).map(r=>{const body=game.bodies.find(b=>b.id===r.body);return distance(p,r.anchor,[body.x,body.y]);}));if(!best||clearance>best.clearance)best={p,clearance};}
 const endpoints=[[best.p[0]-dy/length*.24,best.p[1]+dx/length*.24],[best.p[0]+dy/length*.24,best.p[1]-dx/length*.24]],r=document.querySelector('.hub-surface canvas').getBoundingClientRect(),bounds=JSON.parse(document.querySelector('.spider-game').dataset.bounds),aspect=r.width/r.height,tan=Math.tan(39*Math.PI/360),cameraDistance=Math.max((bounds.maxY-bounds.minY)*.52/.76/2,((bounds.maxX-bounds.minX)*.52/2+.18)/aspect)/tan+.4;
 return endpoints.map(p=>[r.left+r.width/2+(p[0]-(bounds.minX+bounds.maxX)/2)*.52/(cameraDistance*tan*aspect)*r.width/2,r.top+r.height/2-(p[1]-(bounds.minY+bounds.maxY)/2)*.52/(cameraDistance*tan)*r.height/2]);
},id);}
try{for(const mobile of (process.env.CAVE_MOBILE_ONLY==='1'?[true]:[false,true])){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.addInitScript(firstLevel=>localStorage.setItem('buggo.spider.50-level.progress',JSON.stringify({unlocked:firstLevel,stars:Array(50).fill(0),best:Array(50).fill(0)})),firstLevel);await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>r.abort());await p.goto('http://127.0.0.1:4173/?developer=1');
 // Test-only read-only reference to the live puzzle, used to aim physical gestures at moving bubbles.
 await p.evaluate(async()=>{const{SpiderPuzzle}=await import('/spider/engine.js'),start=SpiderPuzzle.prototype.start;SpiderPuzzle.prototype.start=function(...args){window.__inputPuzzle=this;return start.apply(this,args);};});
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');const s=p.locator('[data-house-surface]');await s.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await s.focus();for(const key of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(key);const panel=p.locator('[data-spider-map]');await panel.waitFor({state:'visible'});await p.locator(`[data-spider-level="${firstLevel}"]`).click();const cdp=mobile?await p.context().newCDPSession(p):null,solved=[];
 for(let id=firstLevel;id<=40;id++){
  if(id===firstLevel)await p.locator('[data-spider=start]').click();await p.waitForFunction(id=>window.__inputPuzzle?.state==='playing'&&window.__inputPuzzle.level===id,id);const actions=await p.evaluate(()=>structuredClone(window.__inputPuzzle.spec.solution.actions));let offset=0;
  for(const [i,action] of actions.entries()){
   if(action.kind==='cut'){
    await p.waitForFunction(t=>window.__inputPuzzle.tick>=t,Math.max(0,action.tick+offset-1));
    const [a,b]=await aimCut(p,action.id);
    if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b[0],y:b[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b);await p.mouse.up();}
   }else{
    await p.waitForFunction(t=>window.__inputPuzzle.tick>=t,Math.max(0,action.tick+offset-1));
    const point=await p.evaluate(id=>{const o=window.__inputPuzzle.objects.find(o=>o.id===id);return [o.x,o.y];},action.id),xy=await project(p,point);
    if(mobile){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xy[0],y:xy[1]}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else await p.mouse.click(...xy);
   }
   if(i===0&&action.tick===0)offset=await p.evaluate(()=>window.__inputPuzzle.trace[0]?.tick??0);
  }
  await p.waitForFunction(()=>['won','lost'].includes(window.__inputPuzzle.state));const state=await p.evaluate(()=>({state:window.__inputPuzzle.state,stars:window.__inputPuzzle.result?.stars,trace:window.__inputPuzzle.trace,loss:window.__inputPuzzle.lossReason,tick:window.__inputPuzzle.tick,config:structuredClone(window.__inputPuzzle.spec)}));
  await writeFile('reports/spider-task-08/input-partial.json',JSON.stringify({completed:results,current:{mobile,solved,latest:{id,...state}},complete:false},null,2));
  await p.screenshot({path:`reports/spider-task-08/screens/${mobile?'touch':'mouse'}-${id}.png`});assert.equal(state.state,'won',JSON.stringify({mobile,id,...state}));assert.equal(state.stars,3,JSON.stringify({mobile,id,...state}));solved.push({id,...state});
  await p.locator('[data-spider=next]').click();await p.waitForFunction(id=>window.__inputPuzzle?.level===id+1&&window.__inputPuzzle.state==='playing',id);
 }
 await cdp?.detach();assert.deepEqual(errors,[]);results.push({mobile,solved,chapterTransition:'40 -> 41',errors});await writeFile(`reports/spider-task-08/${output}`,JSON.stringify(results,null,2));console.log(JSON.stringify({mobile,solved:solved.length,errors}));await p.close();
}}finally{await browser.close();}
